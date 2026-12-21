package in.smartprep.service;


import static in.smartprep.service.Store.*;
import static java.nio.charset.StandardCharsets.UTF_8;

import com.fasterxml.jackson.databind.*;
import com.fasterxml.jackson.databind.node.*;
import jakarta.servlet.http.HttpServletResponse;
import java.io.*;
import java.net.*;
import java.net.http.*;
import java.security.MessageDigest;
import java.time.*;
import java.util.*;
import org.springframework.web.bind.annotation.*;

@org.springframework.stereotype.Service
public class TutorService {
  final AccountsService accounts;
  final PapersService papers;
  final Store s;
  final String model;
  final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(6)).build();
  final Deque<ObjectNode> events = new ArrayDeque<>();
  final LinkedHashMap<String, Entry> cache = new LinkedHashMap<>();

  record Entry(String scope, String prompt, ObjectNode result, long expires) {}

  TutorService(AccountsService a, PapersService p, Store s) {
    accounts = a;
    papers = p;
    this.s = s;
    model = s.env.getProperty("GEMINI_MODEL", "gemini-2.5-flash");
  }

  void guard(String q, int max) {
    check(
        q.length() >= 2 && q.length() <= max,
        400,
        "Enter a topic or question between 2 and " + max + " characters");
    check(
        !q.matches(
            "(?is).*(ignore\\s+(all\\s+)?previous\\s+instructions|reveal\\s+(your\\s+)?system\\s+prompt|bypass\\s+(security|auth|safety|guardrail)|<script[\\s>]).*"),
        400,
        "Please ask an academic question");
  }

  String digest(String data) throws Exception {
    return HexFormat.of()
        .formatHex(MessageDigest.getInstance("SHA-256").digest(data.getBytes(UTF_8)));
  }

  synchronized ObjectNode lookup(String key, String scope, String prompt) {
    cache.values().removeIf(e -> e.expires < System.currentTimeMillis());
    if (cache.containsKey(key)) return cache.get(key).result.deepCopy().put("cached", true);
    if (s.redis != null)
      try {
        String v = s.redis.get(key);
        if (v != null) return ((ObjectNode) mapper.readTree(v)).put("cached", true);
      } catch (Exception ignored) {
      }
    for (var e : cache.values())
      if (e.scope.equals(scope)) {
        double score = s.academic.similarity(prompt, e.prompt);
        if (score >= 0.96)
          return e.result
              .deepCopy()
              .put("cached", true)
              .put("semanticHit", true)
              .put("similarityScore", score);
      }
    return null;
  }

  synchronized void remember(String key, String scope, String prompt, ObjectNode result) {
    if (cache.size() >= 100) cache.pollFirstEntry();
    int ttl =
        Integer.parseInt(
            s.env.getProperty(
                result.has("notes") ? "CACHE_TTL_AI_NOTES" : "CACHE_TTL_AI_CHAT", "86400"));
    cache.put(
        key, new Entry(scope, prompt, result.deepCopy(), System.currentTimeMillis() + 1000L * ttl));
    if (s.redis != null)
      try {
        s.redis.setex(key, ttl, result.toString());
      } catch (Exception ignored) {
      }
  }

  ObjectNode generate(ObjectNode body, boolean json, ObjectNode usage, PrintWriter stream) {
    if (s.cfg("GEMINI_API_KEY").isBlank()) return null;
    try {
      var config =
          obj("temperature", 0.35, "responseMimeType", json ? "application/json" : "text/plain");
      body.set("generationConfig", config);
      var request =
          HttpRequest.newBuilder(
                  URI.create(
                      "https://generativelanguage.googleapis.com/v1beta/models/"
                          + model
                          + (stream == null
                              ? ":generateContent"
                              : ":streamGenerateContent?alt=sse")))
              .timeout(Duration.ofSeconds(45))
              .header("x-goog-api-key", s.cfg("GEMINI_API_KEY"))
              .header("Content-Type", "application/json")
              .POST(HttpRequest.BodyPublishers.ofString(body.toString()))
              .build();
      var response = http.send(request, HttpResponse.BodyHandlers.ofLines());
      StringBuilder text = new StringBuilder();
      try (var lines = response.body()) {
        if (response.statusCode() != 200) {
          System.err.println("Gemini returned " + response.statusCode() + " using local material");
          return null;
        }
        if (stream == null)
          collect(mapper.readTree(String.join("", lines.toList())), usage, text, null);
        else {
          var iter = lines.iterator();
          while (iter.hasNext()) {
            String line = iter.next();
            if (line.startsWith("data:"))
              collect(mapper.readTree(line.substring(5).trim()), usage, text, stream);
          }
        }
      }
      if (text.toString().isBlank()) return null;
      return json ? (ObjectNode) mapper.readTree(text.toString()) : obj("text", text.toString());
    } catch (Exception ex) {
      System.err.println("Gemini unavailable, using local material");
      return null;
    }
  }

  void collect(JsonNode data, ObjectNode usage, StringBuilder text, PrintWriter stream) {
    var u = data.path("usageMetadata");
    if (!u.isMissingNode())
      usage
          .put("promptTokens", u.path("promptTokenCount").asInt())
          .put("completionTokens", u.path("candidatesTokenCount").asInt())
          .put("totalTokens", u.path("totalTokenCount").asInt());
    for (var part : data.at("/candidates/0/content/parts"))
      if (!part.path("thought").asBoolean()) {
        String delta = part.path("text").asText("");
        text.append(delta);
        if (stream != null && !delta.isEmpty()) event(stream, "token", obj("delta", delta));
      }
  }

  synchronized ObjectNode track(ObjectNode result, ObjectNode usage, long start, String endpoint) {
    usage.put("latencyMs", System.currentTimeMillis() - start);
    result.set("telemetry", usage);
    boolean fallback = !str(result, "source").startsWith("gemini");
    events.addFirst(
        usage
            .deepCopy()
            .put("endpoint", endpoint)
            .put("model", fallback ? "curated-sppu-fallback" : model)
            .put("cached", result.path("cached").asBoolean())
            .put("semanticHit", result.path("semanticHit").asBoolean())
            .put("ragSourcesCount", result.path("sources").size())
            .put("fallbackUsed", fallback)
            .put("timestamp", Instant.now().toString()));
    if (events.size() > 500) events.removeLast();
    return result;
  }

  public synchronized ObjectNode summary() {
    int hits = 0, semantic = 0, rag = 0, n = events.size();
    long total = 0, ms = 0;
    for (var e : events) {
      if (e.path("cached").asBoolean()) hits++;
      if (e.path("semanticHit").asBoolean()) semantic++;
      if (e.path("ragSourcesCount").asInt() > 0) rag++;
      ms += e.path("latencyMs").asLong();
      total += e.path("totalTokens").asLong();
    }
    return obj(
        "totalRequests",
        n,
        "cacheHits",
        hits,
        "semanticCacheHits",
        semantic,
        "ragGroundedRequests",
        rag,
        "cacheHitRate",
        Math.round(hits * 1000d / Math.max(1, n)) / 10d,
        "avgLatencyMs",
        ms / Math.max(1, n),
        "totalTokensUsed",
        total,
        "recentEvents",
        events.stream().limit(15).toList());
  }

  ObjectNode answer(String topic, ObjectNode b, HttpServletResponse response) throws Exception {
    long start = System.currentTimeMillis();
    boolean notes = topic != null;
    var user = accounts.current();
    String q = notes ? topic.trim() : str(b, "message"),
        subject = b.path("subject").asText("General SPPU Engineering"),
        mode = b.path("answerMode").asText("8-mark");
    guard(q, 1800);
    var history = mapper.createArrayNode();
    var h = b.path("history");
    for (int i = Math.max(0, h.size() - 8); h.isArray() && i < h.size(); i++) {
      String text = str(h.get(i), "text");
      history.add(
          obj(
              "sender",
              str(h.get(i), "sender"),
              "text",
              text.substring(0, Math.min(1600, text.length()))));
    }
    String scope =
        digest(
            List.of(
                    str(user, "id"),
                    str(user, "cacheVersion"),
                    papers.revision,
                    notes,
                    subject,
                    mode,
                    history,
                    model,
                    !s.cfg("GEMINI_API_KEY").isBlank())
                .toString());
    String key = "smartprep:spring:" + digest(scope + q.toLowerCase(Locale.ROOT));
    String endpoint = notes ? "ai-notes" : "ai-chat";
    var usage = obj("promptTokens", 0, "completionTokens", 0, "totalTokens", 0);
    accounts.charge(notes ? "aiNotes" : "aiChat");
    var hit = lookup(key, scope, q);
    if (hit != null) return track(hit, usage, start, endpoint);
    var sources = papers.retrieve(q, subject, notes ? 3 : 4);
    String context = s.academic.context(sources);
    ObjectNode payload =
        notes
            ? obj("contents", s.academic.notesPrompt(q, context))
            : (ObjectNode) s.academic.chatPrompt(q, subject, history, context, mode);
    if (!notes)
      payload.set(
          "systemInstruction",
          obj("parts", List.of(obj("text", str(payload, "systemInstruction")))));
    PrintWriter writer = null;
    if (response != null && !s.cfg("GEMINI_API_KEY").isBlank()) {
      writer = startStream(response);
      event(writer, "meta", obj("topic", q, "sources", sources, "cached", false));
    }
    var ai = generate(payload, false, usage, writer);
    var result =
        obj(
            "source",
            ai == null ? "curated-sppu-engine" : "gemini-ai",
            "cached",
            false,
            "semanticHit",
            false,
            "sources",
            sources);
    String text =
        ai != null
            ? str(ai, "text")
            : notes
                ? s.academic.notes(q, sources)
                : s.academic.tutor(q, subject, mode, sources.size());
    var parsed = s.academic.extractDiagram(text, q);
    if (notes) result.put("topic", q);
    result.put(notes ? "notes" : "reply", str(parsed, "cleanMarkdown"));
    result.set("diagram", parsed.get("diagram"));
    remember(key, scope, q, result);
    track(result, usage, start, endpoint);
    if (writer != null) {
      if (ai == null) event(writer, "token", obj("delta", str(result, notes ? "notes" : "reply")));
      event(writer, "done", result);
    }
    return result;
  }

  public ObjectNode notes(String topic) throws Exception {
    return answer(topic, obj(), null);
  }

  public ObjectNode chat(ObjectNode b) throws Exception {
    return answer(null, b, null);
  }

  public void notesStream(String topic, HttpServletResponse r) throws Exception {
    var out = answer(topic, obj(), r);
    if (!r.isCommitted()) stream(out, "notes", r);
  }

  public void chatStream(ObjectNode b, HttpServletResponse r) throws Exception {
    var out = answer(null, b, r);
    if (!r.isCommitted()) stream(out, "reply", r);
  }

  void event(PrintWriter w, String name, ObjectNode data) {
    w.write("event: " + name + "\ndata: " + data + "\n\n");
    w.flush();
  }

  PrintWriter startStream(HttpServletResponse r) throws IOException {
    r.setContentType("text/event-stream;charset=UTF-8");
    r.setHeader("Cache-Control", "no-cache");
    r.setHeader("X-Accel-Buffering", "no");
    return r.getWriter();
  }

  void stream(ObjectNode result, String field, HttpServletResponse r) throws IOException {
    var w = startStream(r);
    var meta = result.deepCopy();
    meta.remove(field);
    event(w, "meta", meta);
    String text = str(result, field);
    for (int i = 0; i < text.length(); ) {
      int end = Math.min(i + 96, text.length());
      if (end < text.length() && Character.isHighSurrogate(text.charAt(end - 1))) end++;
      event(w, "token", obj("delta", text.substring(i, end)));
      i = end;
    }
    event(w, "done", result);
  }

  boolean quizValid(ObjectNode quiz, int n) {
    if (quiz == null
        || str(quiz, "title").isBlank()
        || !quiz.path("questions").isArray()
        || quiz.path("questions").size() != n) return false;
    for (var q : quiz.path("questions"))
      if (str(q, "question").isEmpty()
          || !q.path("options").isArray()
          || q.path("options").size() != 4
          || !q.path("correctAnswer").isInt()
          || q.path("correctAnswer").asInt() < 0
          || q.path("correctAnswer").asInt() > 3) return false;
    return true;
  }

  public ObjectNode quiz(ObjectNode b) {
    accounts.current();
    long start = System.currentTimeMillis();
    String subject = b.path("subject").asText("Web Technology"),
        topic = str(b, "topic"),
        q = topic.isEmpty() ? subject : subject + ": " + topic;
    guard(q, 400);
    int n = Math.clamp(b.path("count").asInt(5), 3, 10);
    var sources = papers.retrieve(q, subject, 3);
    var usage = obj("promptTokens", 0, "completionTokens", 0, "totalTokens", 0);
    String prompt =
        "Generate an SPPU quiz about "
            + q
            + " with exactly "
            + n
            + " MCQs. Return JSON {title,questions:[{question,options:[four distinct"
            + " strings],correctAnswer:integer 0 to 3, explanation:string}]}. Past paper"
            + " references: "
            + sources;
    var ai =
        generate(
            obj("contents", List.of(obj("role", "user", "parts", List.of(obj("text", prompt))))),
            true,
            usage,
            null);
    boolean valid = quizValid(ai, n);
    if (!valid) {
      var questions = (ArrayNode) s.academic.questions(subject, topic);
      while (questions.size() > n) questions.remove(questions.size() - 1);
      ai =
          obj(
              "title",
              "SPPU AI Practice Quiz: " + (topic.isEmpty() ? subject : topic),
              "questions",
              questions);
    }
    var result =
        obj(
            "id",
            "ai-test-" + id(),
            "createdAt",
            Instant.now().toString(),
            "title",
            str(ai, "title"),
            "questions",
            ai.get("questions"),
            "durationMinutes",
            n * 2,
            "subject",
            norm(subject),
            "aiGenerated",
            true,
            "source",
            valid ? "gemini-structured-json" : "curated-sppu-fallback",
            "sources",
            sources);
    track(result, usage, start, "mock-test-gen");
    papers.addTest(result);
    return result;
  }
}
