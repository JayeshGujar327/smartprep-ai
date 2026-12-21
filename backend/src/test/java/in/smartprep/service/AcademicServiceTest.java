package in.smartprep.service;

import static in.smartprep.service.Store.*;
import static org.junit.jupiter.api.Assertions.*;

import java.util.List;
import org.junit.jupiter.api.*;

class AcademicServiceTest {
  AcademicService rules;

  @BeforeEach
  void setup() throws Exception {
    rules = new AcademicService();
  }

  @Test
  void frequency() {
    var rows = rules.frequency(List.of(obj("content", "SERVLET servlet AJAX")), "web-technology");
    assertEquals("SERVLET", rows.get(0).path("topic").asText());
    assertEquals(2, rows.get(0).path("count").asInt());
  }

  @Test
  void pdf() {
    var p =
        rules.parse("SPPU 2025 Web Technology\nQ1. (a) Explain Servlet [8]\nOR\nQ2. (a) AJAX (6)");
    assertEquals("2025", p.path("examYear").asText());
    assertEquals(14, p.path("totalMarks").asInt());
    assertEquals(1, p.at("/groups/0/questionsB").size());
  }

  @Test
  void retrieval() {
    var chunks =
        rules.chunks(
            "Q1. Explain servlet lifecycle and handling HTTP requests in web applications.");
    assertFalse(chunks.isEmpty());
    var out =
        rules.rank(
            "servlet lifecycle",
            List.of(obj("id", "p1", "snippet", chunks.get(0).asText())),
            1,
            null);
    assertEquals("p1", out.get(0).path("id").asText());
    assertEquals(1, rules.similarity("hello java", "java hello"), 0.00001);
  }

  @Test
  void curated() {
    assertTrue(rules.notes("Servlet", mapper.createArrayNode()).contains("init()"));
    assertTrue(rules.diagram("Servlet").path("nodes").size() > 1);
    assertEquals(5, rules.questions("Web Technology", "Servlet").size());
  }

  @Test
  void fallbackAndDiagram() {
    assertTrue(
        rules.notes("Unknown topic", mapper.createArrayNode()).contains("Offline study outline"));
    var out = rules.extractDiagram("before\n```sppu-diagram\n{}\n```", "Servlet");
    assertEquals("before", out.path("cleanMarkdown").asText());
    assertTrue(out.path("diagram").has("nodes"));
  }
}
