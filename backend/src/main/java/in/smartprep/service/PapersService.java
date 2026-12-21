package in.smartprep.service;

import static in.smartprep.service.Store.*;

import com.fasterxml.jackson.databind.*;
import com.fasterxml.jackson.databind.node.*;
import in.smartprep.Failure;
import java.time.*;
import java.util.*;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.web.bind.annotation.*;

@org.springframework.stereotype.Service
public class PapersService {
  final Store s;
  final AccountsService accounts;
  final List<ObjectNode> chunks = new ArrayList<>();
  volatile String revision;
  final Embeddings embeddings;

  PapersService(Store s, AccountsService a, Embeddings embeddings) {
    this.embeddings = embeddings;
    this.s = s;
    accounts = a;
    for (var p : s.papers) index(p);
    revision = version();
  }

  String version() {
    return UUID.nameUUIDFromBytes(
            s.papers.stream().map(p -> str(p, "id")).sorted().toList().toString().getBytes())
        .toString();
  }

  public ObjectNode health() {
    return obj(
        "status",
        "online",
        "system",
        "SPPU SmartPrep AI - Java Spring Boot",
        "version",
        "2.0.0",
        "database",
        s.db == null ? "Local JSON" : "MongoDB Connected",
        "redis",
        s.redis == null ? "Local cache" : "Redis Connected",
        "timestamp",
        Instant.now().toString());
  }

  public synchronized List<ObjectNode> papers(String subject) {
    return s.papers.stream()
        .filter(p -> subject == null || norm(str(p, "subject")).equals(norm(subject)))
        .toList();
  }

  public synchronized JsonNode analysis(String subject) {
    var ps = papers(subject);
    return s.academic.frequency(ps, subject == null ? "" : subject);
  }

  public synchronized ObjectNode predictions(String subject) {
    var defaults = s.seed.path("DEFAULT_PREDICTIONS");
    var base =
        defaults.has(norm(subject))
            ? defaults.path(norm(subject))
            : defaults.path("web technology");
    var result = obj();
    for (var row :
        papers(subject).isEmpty() ? s.academic.frequency(s.papers, subject) : analysis(subject)) {
      int n = row.path("count").asInt();
      result.withArray(n >= 15 ? "veryHigh" : n >= 8 ? "high" : "medium").add(str(row, "topic"));
    }
    for (String k : List.of("veryHigh", "high", "medium"))
      if (!result.has(k)) result.set(k, base.path(k));
    return result;
  }

  public JsonNode units(String subject) {
    return s.seed.path("unitAnalysisData").path(norm(subject).replace(' ', '-')).isArray()
        ? s.seed.path("unitAnalysisData").get(norm(subject).replace(' ', '-'))
        : mapper.createArrayNode();
  }

  public JsonNode notes(String subject) {
    var n = s.seed.path("notesData").path(norm(subject).replace(' ', '-'));
    return n.isArray() ? n : mapper.createArrayNode();
  }

  public ObjectNode upload(ObjectNode b) {
    return ingest(b, false);
  }

  public ObjectNode pdf(ObjectNode b) {
    return ingest(b, true);
  }

  synchronized ObjectNode ingest(ObjectNode b, boolean onlyPdf) {
    String content = str(b, "content"), base64 = str(b, "pdfBase64");
    JsonNode parsed = obj();
    check(!onlyPdf || !base64.isBlank(), 400, "pdfBase64 payload is required");
    if (!base64.isBlank()) {
      check(base64.length() < 22000000, 413, "PDF too large");
      try (var doc =
          Loader.loadPDF(
              Base64.getDecoder()
                  .decode(base64.replaceFirst("^data:application/pdf;base64,", "")))) {
        String text = new PDFTextStripper().getText(doc).trim();
        if (!text.isEmpty() || onlyPdf) content = text;
      } catch (Exception e) {
        check(!onlyPdf && !content.isEmpty(), 400, "Invalid or encrypted PDF");
      }
    }
    check(!content.isBlank(), 400, "Text required. Scanned PDFs need OCR first.");
    check(content.length() <= 1000000, 413, "Too much text");
    if (!base64.isBlank()) parsed = s.academic.parse(content);
    var p =
        obj(
            "id",
            "qp-" + id(),
            "content",
            content,
            "createdAt",
            Instant.now().toString(),
            "fileName",
            str(b, "fileName"));
    for (String k : List.of("subject", "examYear", "examType")) {
      String val = str(b, k);
      if (val.isEmpty()) val = str(parsed, k);
      if (val.isEmpty())
        val =
            switch (k) {
              case "subject" -> "web technology";
              case "examYear" -> "2025";
              default -> "End Sem";
            };
      p.put(k, val);
    }
    var identity = accounts.authenticate();
    if (identity != null) p.put("ownerId", identity.id());
    p =
        mapper.valueToTree(
            new in.smartprep.model.QuestionPaper(
                str(p, "id"),
                str(p, "subject"),
                str(p, "examYear"),
                str(p, "examType"),
                str(p, "content"),
                str(p, "fileName"),
                str(p, "createdAt"),
                identity == null ? null : identity.id()));
    s.save("papers", p);
    s.papers.addFirst(p);
    int count = index(p);
    revision = version();
    return onlyPdf
        ? obj(
            "message",
            "PDF parsed and indexed",
            "paper",
            p,
            "parsed",
            parsed,
            "ragChunksIndexed",
            count)
        : p.deepCopy().put("ragChunksIndexed", count).set("parsed", parsed);
  }

  public synchronized ObjectNode delete(String id) throws Exception {
    var identity = accounts.authenticate();
    check(identity != null, 401, "Sign in again to continue");
    var paper =
        s.papers.stream()
            .filter(p -> str(p, "id").equals(id))
            .findFirst()
            .orElseThrow(() -> new Failure(404, "Paper not found"));
    check(
        identity.role().equals("admin") || identity.id().equals(str(paper, "ownerId")),
        403,
        "Only the uploader or administrator may delete this paper");
    s.remove("papers", id);
    s.papers.removeIf(p -> str(p, "id").equals(id));
    chunks.removeIf(c -> str(c, "paperId").equals(id));
    revision = version();
    return obj("message", "Paper deleted successfully");
  }

  int index(ObjectNode p) {
    int i = 0;
    for (var text : s.academic.chunks(str(p, "content"))) {
      chunks.add(
          obj(
              "id",
              str(p, "id") + "-" + (++i),
              "paperId",
              str(p, "id"),
              "subject",
              str(p, "subject"),
              "examYear",
              str(p, "examYear"),
              "examType",
              str(p, "examType"),
              "snippet",
              text));
    }
    return i;
  }

  JsonNode retrieve(String query, String subject, int count) {
    List<ObjectNode> snapshot;
    synchronized (this) {
      snapshot = List.copyOf(chunks);
    }
    var chosen =
        snapshot.stream().filter(c -> norm(str(c, "subject")).equals(norm(subject))).toList();
    var candidates = chosen.isEmpty() ? snapshot : chosen;
    return embeddings.rank(query, candidates, count);
  }

  public synchronized List<ObjectNode> tests(String subject) {
    var matches =
        s.tests.stream().filter(t -> norm(str(t, "subject")).equals(norm(subject))).toList();
    return matches.isEmpty() ? List.copyOf(s.tests) : matches;
  }

  synchronized void addTest(ObjectNode t) {
    s.save("tests", t);
    s.tests.addFirst(t);
  }
}
