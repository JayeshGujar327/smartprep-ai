package in.smartprep.controller;

import com.fasterxml.jackson.databind.*;
import com.fasterxml.jackson.databind.node.*;
import in.smartprep.service.*;
import java.time.*;
import java.util.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/billing")
public class BillingController {
  private final BillingService service;

  public BillingController(BillingService service) {
    this.service = service;
  }

  @GetMapping("/plans")
  public ObjectNode plans() {
    return service.plans();
  }

  @GetMapping("/subscription")
  public ObjectNode status() {
    return service.status();
  }

  @GetMapping("/invoices")
  public ObjectNode invoices() {
    return service.invoices();
  }

  @PostMapping("/change-plan")
  public ObjectNode change(@RequestBody ObjectNode b) {
    return service.change(b);
  }

  @PostMapping("/create-order")
  public ObjectNode create(@RequestBody ObjectNode b) {
    return service.create(b);
  }

  @PostMapping("/verify-payment")
  public ObjectNode verify(@RequestBody ObjectNode b) throws Exception {
    return service.verify(b);
  }

  @PostMapping("/webhook")
  public ObjectNode webhook(
      @RequestBody byte[] body,
      @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature)
      throws Exception {
    return service.webhook(body, signature);
  }
}
