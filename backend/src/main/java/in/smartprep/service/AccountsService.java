package in.smartprep.service;

import static in.smartprep.service.Store.*;

import com.auth0.jwt.*;
import com.auth0.jwt.algorithms.Algorithm;
import com.fasterxml.jackson.databind.node.*;
import in.smartprep.Failure;
import jakarta.servlet.http.HttpServletRequest;
import java.time.*;
import java.util.*;
import org.springframework.web.bind.annotation.*;

@org.springframework.stereotype.Service
public class AccountsService {
  final Store s;
  final Algorithm alg;
  final HttpServletRequest req;

  AccountsService(Store s, HttpServletRequest r) {
    this.s = s;
    req = r;
    alg = Algorithm.HMAC256(s.secret);
  }

  ObjectNode byMail(String mail) {
    return s.users.values().stream()
        .filter(u -> str(u, "email").equalsIgnoreCase(mail))
        .findFirst()
        .orElse(null);
  }

  void password(String p) {
    check(
        p.length() >= 6 && p.getBytes(java.nio.charset.StandardCharsets.UTF_8).length <= 72,
        400,
        "Use at least 6 characters and at most 72 bytes");
  }

  String email(ObjectNode body) {
    String mail = str(body, "email").toLowerCase(Locale.ROOT);
    check(mail.matches("[^@\\s]+@[^@\\s]+[.][^@\\s]+"), 400, "Invalid email address");
    return mail;
  }

  public synchronized String register(ObjectNode b) {
    String mail = email(b), name = str(b, "name"), p = b.path("password").asText("");
    password(p);
    check(byMail(mail) == null, 400, "Email already exists");
    check(name.length() <= 100, 400, "Name too long");
    var u =
        obj(
            "id",
            id(),
            "email",
            mail,
            "name",
            name.isEmpty() ? mail.split("@")[0] : name,
            "password",
            bcrypt.encode(p),
            "status",
            "active",
            "role",
            "student",
            "createdAt",
            Instant.now().toString(),
            "avatar",
            "",
            "college",
            "",
            "branch",
            "",
            "semester",
            "",
            "prn",
            "",
            "storageUsedBytes",
            0);
    plan(u, "free", "monthly");
    save(u);
    s.users.put(str(u, "id"), u);
    return "User Registered Successfully";
  }

  public synchronized String login(ObjectNode b) {
    var u = byMail(email(b));
    check(u != null, 404, "User Not Found");
    check(
        bcrypt.matches(b.path("password").asText(""), str(u, "password")), 401, "Invalid Password");
    check(str(u, "status").equals("active"), 403, "Account disabled");
    String sid = id(), agent = Objects.toString(req.getHeader("User-Agent"), "");
    Instant now = Instant.now();
    var sessions = u.withArray("sessions");
    sessions.insert(
        0,
        obj(
            "sessionId",
            sid,
            "deviceName",
            agent.contains("Mobile") ? "Mobile" : "Computer",
            "browser",
            agent.contains("Edg/")
                ? "Edge"
                : agent.contains("Chrome/")
                    ? "Chrome"
                    : agent.contains("Firefox") ? "Firefox" : "Browser",
            "os",
            agent.contains("Windows")
                ? "Windows"
                : agent.contains("Linux") ? "Linux" : agent.contains("Mac") ? "macOS" : "Other",
            "ipAddress",
            req.getRemoteAddr(),
            "location",
            "Unknown",
            "lastActive",
            now.toString()));
    while (sessions.size() > 30) sessions.remove(sessions.size() - 1);
    save(u);
    return JWT.create()
        .withClaim("id", str(u, "id"))
        .withClaim("email", str(u, "email"))
        .withClaim("name", str(u, "name"))
        .withJWTId(sid)
        .withIssuedAt(now)
        .withExpiresAt(now.plusSeconds(604800))
        .sign(alg);
  }

  public record Identity(String id, String role) {}

  public synchronized Identity authenticate() {
    try {
      var user = current();
      return new Identity(str(user, "id"), str(user, "role"));
    } catch (Failure e) {
      return null;
    }
  }

  synchronized ObjectNode current() {
    String header = Objects.toString(req.getHeader("Authorization"), "");
    if (header.startsWith("Bearer "))
      try {
        var token = JWT.require(alg).build().verify(header.substring(7));
        var u = s.users.get(token.getClaim("id").asString());
        if (u != null && "active".equals(str(u, "status")))
          for (var device : u.withArray("sessions")) {
            if (str(device, "sessionId").equals(token.getId())) {
              req.setAttribute("sid", token.getId());
              if (Instant.parse(str(u.path("subscription"), "currentPeriodEnd"))
                  .isBefore(Instant.now())) {
                plan(u, "free", "monthly");
                save(u);
              }
              return u;
            }
          }
      } catch (com.auth0.jwt.exceptions.JWTVerificationException ignored) {
      }
    throw new Failure(401, "Sign in again to continue");
  }

  void save(ObjectNode u) {
    s.save("users", u);
  }

  public synchronized ObjectNode profile() {
    var u = current().deepCopy();
    u.remove(List.of("password", "sessions", "orders", "invoices", "usageQuotas"));
    return obj("user", u);
  }

  public synchronized ObjectNode update(ObjectNode b) {
    var u = current();
    if (b.has("email")) {
      String mail = email(b);
      check(byMail(mail) == null || byMail(mail) == u, 400, "Email already exists");
      u.put("email", mail);
    }
    for (String k : List.of("avatar", "name", "college", "branch", "semester", "prn"))
      if (b.has(k)) u.put(k, str(b, k));
    save(u);
    return profile().put("message", "Profile updated successfully");
  }

  public synchronized ObjectNode storage() {
    var u = current();
    long used = u.path("storageUsedBytes").asLong(), limit = u.path("storageLimitBytes").asLong();
    long cache = u.path("cacheCleared").asBoolean() ? 0 : Math.round(.18 * used),
        notes = Math.round(.52 * used);
    return obj(
        "usedBytes",
        used,
        "limitBytes",
        limit,
        "usedMB",
        used / 1048576d,
        "limitMB",
        limit / 1048576d,
        "percentUsed",
        100d * used / limit,
        "breakdown",
        obj(
            "aiNotesBytes",
            notes,
            "pyqPdfsBytes",
            used - cache - notes,
            "cachedQueriesBytes",
            cache));
  }

  public synchronized ObjectNode clear() {
    var u = current();
    long freed = storage().at("/breakdown/cachedQueriesBytes").asLong();
    u.put("storageUsedBytes", u.path("storageUsedBytes").asLong() - freed)
        .put("cacheCleared", true)
        .put("cacheVersion", id());
    save(u);
    return obj("message", "Cache cleared", "freedMB", freed / 1048576d);
  }

  public synchronized ObjectNode changePassword(ObjectNode b) {
    var u = current();
    String p = b.path("newPassword").asText("");
    password(p);
    check(
        bcrypt.matches(b.path("currentPassword").asText(""), str(u, "password")),
        400,
        "Incorrect current password");
    u.put("password", bcrypt.encode(p));
    revokeOthers();
    return obj("message", "Password updated successfully.");
  }

  public synchronized ObjectNode devices() {
    var list = current().withArray("sessions").deepCopy();
    for (var d : list)
      ((ObjectNode) d).put("isCurrent", str(d, "sessionId").equals(req.getAttribute("sid")));
    return obj("sessions", list);
  }

  public synchronized ObjectNode revoke(String sessionId) {
    var u = current();
    check(!sessionId.equals(req.getAttribute("sid")), 400, "Use logout for the current session");
    var a = u.withArray("sessions");
    for (int i = a.size() - 1; i >= 0; i--)
      if (str(a.get(i), "sessionId").equals(sessionId)) a.remove(i);
    save(u);
    return obj("message", "Session revoked", "sessionId", sessionId);
  }

  public synchronized ObjectNode revokeOthers() {
    var u = current();
    var a = u.withArray("sessions");
    for (int i = a.size() - 1; i >= 0; i--)
      if (!str(a.get(i), "sessionId").equals(req.getAttribute("sid"))) a.remove(i);
    save(u);
    return obj("message", "Other sessions revoked");
  }

  public synchronized ObjectNode disable() {
    var u = current();
    u.put("status", "disabled").withArray("sessions").removeAll();
    save(u);
    return obj("message", "Account disabled");
  }

  public synchronized ObjectNode delete() throws Exception {
    String key = str(current(), "id");
    s.remove("users", key);
    s.users.remove(key);
    return obj("message", "Account deleted");
  }

  void plan(ObjectNode u, String key, String cycle) {
    var p = s.seed.path("SUBSCRIPTION_PLANS").path(key);
    check(!p.isMissingNode(), 400, "Unknown plan");
    Instant now = Instant.now();
    u.set(
        "subscription",
        obj(
            "planId",
            key,
            "planName",
            str(p, "name"),
            "badge",
            str(p, "badge"),
            "priceMonthly",
            p.path("priceMonthly"),
            "status",
            "active",
            "billingCycle",
            cycle,
            "currentPeriodStart",
            now.toString(),
            "currentPeriodEnd",
            now.plusSeconds(86400L * (cycle.equals("annual") ? 365 : 30)).toString()));
    var q = p.path("quotas");
    u.put("storageLimitBytes", q.path("storageLimitBytes").asLong());
    var quotas = obj("lastResetDate", now.toString());
    for (String k :
        List.of("aiNotes", "aiChat", "pyqVolume", "reconciliationJobs", "fuzzyMatchingChecks"))
      quotas.set(
          k, obj("used", 0, "limit", q.path(k).asInt(k.equals("reconciliationJobs") ? 10 : 200)));
    u.set("usageQuotas", quotas);
  }

  synchronized void charge(String key) {
    var u = current();
    var quotas = u.withObject("/usageQuotas");
    if (Instant.parse(str(quotas, "lastResetDate")).plusSeconds(2592000).isBefore(Instant.now())) {
      for (var item : quotas) if (item.isObject()) ((ObjectNode) item).put("used", 0);
      quotas.put("lastResetDate", Instant.now().toString());
    }
    var q = quotas.withObject("/" + key);
    int used = q.path("used").asInt();
    check(used < q.path("limit").asInt(), 429, "Plan quota reached for " + key);
    int next = used + 1;
    if (s.redis != null)
      try {
        String counter =
            "smartprep:spring:quota:"
                + str(u, "id")
                + ":"
                + key
                + ":"
                + str(quotas, "lastResetDate");
        long count =
            (Long)
                s.redis.eval(
                    "local n=tonumber(redis.call('GET',KEYS[1]) or ARGV[1]); if"
                        + " n>=tonumber(ARGV[2]) then return -1 end;"
                        + " redis.call('SET',KEYS[1],n+1,'EX',2592000); return n+1",
                    List.of(counter),
                    List.of("" + used, "" + q.path("limit").asInt()));
        check(count > 0, 429, "Plan quota reached for " + key);
        next = (int) count;
      } catch (redis.clients.jedis.exceptions.JedisException ignored) {
      }
    q.put("used", next);
    save(u);
  }
}
