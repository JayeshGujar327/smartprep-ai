package in.smartprep.service;

import com.fasterxml.jackson.databind.*;
import com.fasterxml.jackson.databind.node.*;
import com.mongodb.ConnectionString;
import com.mongodb.client.*;
import in.smartprep.Failure;
import jakarta.annotation.PreDestroy;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.time.*;
import java.util.*;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import redis.clients.jedis.JedisPooled;

@Component
public class Store {
  static final ObjectMapper mapper = new ObjectMapper();
  static final BCryptPasswordEncoder bcrypt = new BCryptPasswordEncoder();

  static ObjectNode obj(Object... kv) {
    ObjectNode n = mapper.createObjectNode();
    for (int i = 0; i < kv.length; i += 2) n.set((String) kv[i], mapper.valueToTree(kv[i + 1]));
    return n;
  }

  static String str(JsonNode n, String key) {
    return n.path(key).asText("").trim();
  }

  static String id() {
    return UUID.randomUUID().toString();
  }

  static String norm(String s) {
    return s.trim().toLowerCase(Locale.ROOT).replace('-', ' ');
  }

  static void check(boolean ok, int status, String msg) {
    if (!ok) throw new Failure(status, msg);
  }

  final Environment env;
  final ObjectNode seed;
  final Map<String, ObjectNode> users = new LinkedHashMap<>();
  final List<ObjectNode> papers = new ArrayList<>(), tests = new ArrayList<>();
  final Path dir;
  final AcademicService academic;
  MongoClient mongo;
  MongoDatabase db;
  in.smartprep.repository.DocumentRepository repository;
  JedisPooled redis;

  public JedisPooled redis() {
    return redis;
  }

  final String secret;

  String cfg(String name) {
    return env.getProperty(name, "").trim();
  }

  Store(Environment env, AcademicService academic) throws Exception {
    this.academic = academic;
    this.env = env;
    dir = Path.of(env.getProperty("DATA_DIR", "./data"));
    Files.createDirectories(dir);
    Path key = dir.resolve("jwt.key");
    if (cfg("JWT_SECRET").isBlank() && !Files.exists(key))
      Files.writeString(key, id() + id(), StandardOpenOption.CREATE_NEW);
    secret = cfg("JWT_SECRET").isBlank() ? Files.readString(key).trim() : cfg("JWT_SECRET");
    check(secret.length() >= 20, 400, "JWT_SECRET must be at least 20 characters");
    seed = (ObjectNode) mapper.readTree(getClass().getResourceAsStream("/seed.json"));
    if (!cfg("MONGO_URI").isBlank()) {
      var uri = new ConnectionString(cfg("MONGO_URI"));
      mongo = MongoClients.create(uri);
      db = mongo.getDatabase(Objects.requireNonNullElse(uri.getDatabase(), "smartprep"));
      repository = new in.smartprep.repository.MongoDocumentRepository(mongo, db.getName());
    }
    if (repository == null) repository = new in.smartprep.repository.LocalDocumentRepository(dir);
    if (!cfg("REDIS_ENABLED").equals("false")
        && (!cfg("REDIS_URL").isBlank() || cfg("REDIS_ENABLED").equals("true"))) {
      try {
        redis =
            new JedisPooled(
                java.net.URI.create(
                    env.getProperty(
                        "REDIS_URL",
                        "redis://"
                            + (cfg("REDIS_PASSWORD").isEmpty()
                                ? ""
                                : ":"
                                    + java.net.URLEncoder.encode(
                                            cfg("REDIS_PASSWORD"), StandardCharsets.UTF_8)
                                        .replace("+", "%20")
                                    + "@")
                            + env.getProperty("REDIS_HOST", "localhost")
                            + ":"
                            + env.getProperty("REDIS_PORT", "6379"))));
        redis.ping();
      } catch (Exception ex) {
        redis = null;
        System.err.println("Redis unavailable, using local cache");
      }
    }
    for (var u : load("users")) users.put(str(u, "id"), u);
    papers.addAll(load("papers"));
    tests.addAll(load("tests"));
    if (!initialized()) {
      for (var p : seed.path("initialQuestionPapers")) {
        papers.add((ObjectNode) p);
        save("papers", (ObjectNode) p);
      }
      for (var t : seed.path("mockTestsData")) {
        if (!t.has("id")) ((ObjectNode) t).put("id", id());
        tests.add((ObjectNode) t);
        save("tests", (ObjectNode) t);
      }
      if (env.getProperty("DEMO_ENABLED", db == null ? "true" : "false").equals("true")) {
        ObjectNode u = seed.withObject("/demoUser").deepCopy();
        u.put("password", bcrypt.encode("password123")).put("createdAt", Instant.now().toString());
        u.withObject("/usageQuotas")
            .put("lastResetDate", Instant.now().minusSeconds(12 * 86400).toString());
        u.withObject("/subscription")
            .put("currentPeriodStart", Instant.now().minusSeconds(12 * 86400).toString())
            .put("currentPeriodEnd", Instant.now().plusSeconds(18 * 86400).toString());
        users.put(str(u, "id"), u);
        save("users", u);
      }
      save("meta", obj("id", "initialized"));
    }
  }

  boolean initialized() throws Exception {
    return !load("meta").isEmpty();
  }

  List<ObjectNode> load(String type) throws Exception {
    List<ObjectNode> rows = repository.load(type);
    rows.sort(
        Comparator.comparing((ObjectNode n) -> str(n, "createdAt"))
            .reversed()
            .thenComparing(n -> str(n, "id")));
    return rows;
  }

  synchronized void save(String type, ObjectNode row) {
    repository.save(type, row);
  }

  synchronized void remove(String type, String key) throws IOException {
    repository.remove(type, key);
  }

  @PreDestroy
  void close() {

    if (redis != null) redis.close();
    if (mongo != null) mongo.close();
  }
}
