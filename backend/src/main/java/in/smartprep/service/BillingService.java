package in.smartprep.service;

import static in.smartprep.service.Store.*;
import static java.nio.charset.StandardCharsets.UTF_8;

import com.fasterxml.jackson.databind.*;
import com.fasterxml.jackson.databind.node.*;
import in.smartprep.Failure;
import java.security.MessageDigest;
import java.time.*;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

@org.springframework.stereotype.Service
public class BillingService {
  final AccountsService a;
  final Store s;
  final boolean demo;

  BillingService(AccountsService a, Store s) {
    this.a = a;
    this.s = s;
    demo = s.cfg("RAZORPAY_KEY_ID").isBlank() && s.cfg("RAZORPAY_KEY_SECRET").isBlank();
  }

  JsonNode plansData() {
    return s.seed.path("SUBSCRIPTION_PLANS");
  }

  public ObjectNode plans() {
    var list = mapper.createArrayNode();
    plansData().forEach(list::add);
    return obj("success", true, "plans", list);
  }

  public ObjectNode status() {
    synchronized (a) {
      var u = a.current();
      var sub = u.withObject("/subscription").deepCopy();
      var plan = plansData().path(str(sub, "planId"));
      sub.put("badge", str(plan, "badge"))
          .put("priceMonthly", plan.path("priceMonthly").asInt())
          .put(
              "daysUntilReset",
              (int)
                  Math.ceil(
                      Duration.between(Instant.now(), Instant.parse(str(sub, "currentPeriodEnd")))
                              .toSeconds()
                          / 86400d));
      var q = u.withObject("/usageQuotas").deepCopy();
      q.remove("lastResetDate");
      q.fields()
          .forEachRemaining(
              e -> {
                var n = (ObjectNode) e.getValue();
                n.put("label", e.getKey())
                    .put(
                        "percentage",
                        Math.min(
                            100,
                            Math.round(
                                100d
                                    * n.path("used").asInt()
                                    / Math.max(1, n.path("limit").asInt()))));
              });
      var stats = a.storage();
      q.set(
          "cloudStorage",
          obj(
              "percentage",
              stats.path("percentUsed"),
              "usedBytes",
              stats.path("usedBytes"),
              "limitBytes",
              stats.path("limitBytes"),
              "label",
              "Cloud Storage Quota"));
      return obj(
          "success", true, "subscription", sub, "quotas", q, "invoices", u.withArray("invoices"));
    }
  }

  public ObjectNode invoices() {
    synchronized (a) {
      return obj("success", true, "invoices", a.current().withArray("invoices"));
    }
  }

  public ObjectNode change(ObjectNode b) {
    synchronized (a) {
      var u = a.current();
      String plan = str(b, "planId");
      check(plan.equals("free") || demo, 403, "Paid upgrades require verified checkout");
      a.plan(u, plan, "monthly");
      a.save(u);
      return obj("success", true, "message", "Plan changed", "subscription", u.get("subscription"));
    }
  }

  public ObjectNode create(ObjectNode b) {
    a.current();
    String plan = str(b, "planId"), cycle = b.path("billingCycle").asText("monthly");
    var p = plansData().path(plan);
    check(
        !p.isMissingNode() && !plan.equals("free") && List.of("monthly", "annual").contains(cycle),
        400,
        "Invalid paid plan or cycle");
    int price =
        cycle.equals("annual")
            ? 12 * p.path("priceAnnualMonthly").asInt()
            : p.path("priceMonthly").asInt();
    var order = obj("currency", "INR", "amount", price * 100, "receipt", id());
    if (demo) order.put("id", "order_demo_" + id()).put("entity", "order").put("status", "created");
    else {
      check(
          !s.cfg("RAZORPAY_KEY_ID").isBlank() && !s.cfg("RAZORPAY_KEY_SECRET").isBlank(),
          503,
          "Incomplete payment configuration");
      try {
        order =
            RestClient.create()
                .post()
                .uri("https://api.razorpay.com/v1/orders")
                .headers(
                    h -> h.setBasicAuth(s.cfg("RAZORPAY_KEY_ID"), s.cfg("RAZORPAY_KEY_SECRET")))
                .body(order)
                .retrieve()
                .body(ObjectNode.class);
      } catch (Exception ex) {
        throw new Failure(502, "Razorpay order failed");
      }
    }
    var response =
        obj(
            "success",
            true,
            "order",
            order,
            "planId",
            plan,
            "billingCycle",
            cycle,
            "price",
            price,
            "key",
            demo ? "rzp_test_demo" : s.cfg("RAZORPAY_KEY_ID"),
            "demo",
            demo);
    String banner =
        "<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><rect width='100%'"
            + " height='100%' fill='white'/><text x='150' y='150' text-anchor='middle'"
            + " font-size='18'>"
            + (demo ? "DEMO - DO NOT PAY" : "Use Razorpay Checkout")
            + "</text></svg>";
    response.set(
        "upiDetails",
        obj(
            "vpa",
            demo ? "DEMO ONLY" : "Use Razorpay Checkout",
            "amount",
            price,
            "upiString",
            "",
            "qrCodeUrl",
            "data:image/svg+xml;base64,"
                + Base64.getEncoder().encodeToString(banner.getBytes(UTF_8))));
    synchronized (a) {
      var u = a.current();
      u.withObject("/orders").set(str(order, "id"), response);
      a.save(u);
    }
    return response;
  }

  boolean valid(byte[] body, String signature, String key) throws Exception {
    if (key.isBlank() || signature == null) return false;
    Mac mac = Mac.getInstance("HmacSHA256");
    mac.init(new SecretKeySpec(key.getBytes(UTF_8), "HmacSHA256"));
    return MessageDigest.isEqual(
        HexFormat.of().formatHex(mac.doFinal(body)).getBytes(UTF_8), signature.getBytes(UTF_8));
  }

  public ObjectNode verify(ObjectNode b) throws Exception {
    synchronized (a) {
      var u = a.current();
      String oid = str(b, "razorpay_order_id"),
          pid = str(b, "razorpay_payment_id"),
          sig = str(b, "razorpay_signature");
      var orders = u.withObject("/orders");
      var o = orders.path(oid);
      check(
          !o.isMissingNode() && !pid.isBlank() && o.path("demo").asBoolean() == demo,
          400,
          "Unknown or processed order");
      String plan = str(o, "planId"), cycle = str(o, "billingCycle");
      check(str(b, "planId").equals(plan), 400, "Plan mismatch");
      check(
          demo
              ? sig.startsWith("sig_verified_")
              : valid((oid + "|" + pid).getBytes(UTF_8), sig, s.cfg("RAZORPAY_KEY_SECRET")),
          400,
          "Invalid payment signature");
      int price = o.path("price").asInt();
      if (!demo) {
        check(pid.matches("pay_[A-Za-z0-9]+"), 400, "Invalid payment ID");
        ObjectNode payment;
        try {
          payment =
              RestClient.create()
                  .get()
                  .uri("https://api.razorpay.com/v1/payments/{id}", pid)
                  .headers(
                      h -> h.setBasicAuth(s.cfg("RAZORPAY_KEY_ID"), s.cfg("RAZORPAY_KEY_SECRET")))
                  .retrieve()
                  .body(ObjectNode.class);
        } catch (Exception ex) {
          throw new Failure(502, "Could not confirm captured payment");
        }
        check(
            payment != null
                && str(payment, "order_id").equals(oid)
                && str(payment, "status").equals("captured")
                && str(payment, "currency").equals("INR")
                && payment.path("amount").asInt() == price * 100,
            400,
            "Payment was not captured for this order");
      }
      double tax = Math.round(price * 18d / 118 * 100) / 100d;
      a.plan(u, plan, cycle);
      String number = (demo ? "DEMO-" : "INV-") + id();
      var invoice =
          obj(
              "id",
              number,
              "date",
              LocalDate.now().toString(),
              "amount",
              price,
              "tax",
              tax,
              "baseAmount",
              Math.round((price - tax) * 100) / 100d,
              "currency",
              "INR",
              "planId",
              plan,
              "planName",
              str(plansData().get(plan), "name"),
              "status",
              "Paid",
              "paymentMethod",
              demo ? "SIMULATION - No payment" : str(b, "paymentMethod"),
              "razorpayPaymentId",
              pid,
              "pdfFilename",
              number + ".pdf",
              "demo",
              demo);
      orders.remove(oid);
      u.withArray("invoices").insert(0, invoice);
      a.save(u);
      return obj(
          "success",
          true,
          "message",
          demo ? "Demo plan activated. No money charged." : "Payment verified",
          "subscription",
          u.get("subscription"),
          "invoice",
          invoice);
    }
  }

  public ObjectNode webhook(byte[] body, String signature) throws Exception {
    if (!demo || !s.cfg("RAZORPAY_WEBHOOK_SECRET").isBlank())
      check(
          valid(body, signature, s.cfg("RAZORPAY_WEBHOOK_SECRET")),
          401,
          "Invalid webhook signature");
    return obj("status", "ok", "event", str(mapper.readTree(body), "event"));
  }
}
