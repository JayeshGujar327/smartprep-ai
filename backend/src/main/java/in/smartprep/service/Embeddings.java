package in.smartprep.service;


import static in.smartprep.service.Store.*;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.net.*;
import java.net.http.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import org.springframework.stereotype.Component;

/** Bounded, lazy Gemini retrieval. Sparse scoring remains available offline. */
@Component
class Embeddings {
  final Store s;
  final HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();
  final Map<String, JsonNode> vectors =
      Collections.synchronizedMap(
          new LinkedHashMap<>() {
            protected boolean removeEldestEntry(Map.Entry<String, JsonNode> e) {
              return size() > 600;
            }
          });
  volatile long retryAfter;

  Embeddings(Store s) {
    this.s = s;
  }

  JsonNode embed(String text, String task) {
    if (s.cfg("GEMINI_API_KEY").isBlank() || System.currentTimeMillis() < retryAfter) return null;
    String model = s.env.getProperty("GEMINI_EMBEDDING_MODEL", "gemini-embedding-001");
    var payload =
        obj(
            "model",
            "models/" + model,
            "taskType",
            task,
            "content",
            obj("parts", List.of(obj("text", text))));
    try {
      var req =
          HttpRequest.newBuilder(
                  URI.create(
                      "https://generativelanguage.googleapis.com/v1beta/models/"
                          + model
                          + ":embedContent"))
              .timeout(Duration.ofSeconds(4))
              .header("x-goog-api-key", s.cfg("GEMINI_API_KEY"))
              .header("Content-Type", "application/json")
              .POST(HttpRequest.BodyPublishers.ofString(payload.toString()))
              .build();
      var response = client.send(req, HttpResponse.BodyHandlers.ofString());
      if (response.statusCode() == 200) {
        var values = mapper.readTree(response.body()).at("/embedding/values");
        if (values.isArray() && !values.isEmpty()) return values;
      }
    } catch (Exception ignored) {
    }
    retryAfter = System.currentTimeMillis() + 60000;
    return null;
  }

  JsonNode rank(String query, List<ObjectNode> rows, int count) {
    if (rows.isEmpty()) return mapper.createArrayNode();
    JsonNode queryVec = embed(query, "RETRIEVAL_QUERY");
    if (queryVec != null) {
      var jobs = new ArrayList<CompletableFuture<Void>>();
      for (var row : rows) {
        String key = str(row, "id");
        if (vectors.containsKey(key)) continue;
        if (jobs.size() == 12) break;
        jobs.add(
            CompletableFuture.runAsync(
                () -> {
                  var vector = embed(str(row, "snippet"), "RETRIEVAL_DOCUMENT");
                  if (vector != null) vectors.put(key, vector);
                }));
      }
      try {
        CompletableFuture.allOf(jobs.toArray(CompletableFuture[]::new)).get(5, TimeUnit.SECONDS);
      } catch (Exception ignored) {
      }
      rows =
          rows.stream()
              .map(
                  r -> {
                    var copy = r.deepCopy();
                    copy.set("vector", vectors.get(str(r, "id")));
                    return copy;
                  })
              .toList();
    }
    return s.academic.rank(query, rows, count, queryVec);
  }
}
