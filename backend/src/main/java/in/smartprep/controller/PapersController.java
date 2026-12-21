package in.smartprep.controller;

import com.fasterxml.jackson.databind.*;
import com.fasterxml.jackson.databind.node.*;
import in.smartprep.service.*;
import java.time.*;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class PapersController {
  private final PapersService service;

  public PapersController(PapersService service) {
    this.service = service;
  }

  @GetMapping("/health")
  public ObjectNode health() {
    return service.health();
  }

  @GetMapping({"/papers", "/papers/{subject}"})
  public List<ObjectNode> papers(@PathVariable(required = false) String subject) {
    return service.papers(subject);
  }

  @GetMapping({
    "/papers/analysis",
    "/papers/analysis/{subject}",
    "/papers/analyze",
    "/papers/analyze/{subject}"
  })
  public JsonNode analysis(@PathVariable(required = false) String subject) {
    return service.analysis(subject);
  }

  @GetMapping("/predictions/{subject}")
  public ObjectNode predictions(@PathVariable String subject) {
    return service.predictions(subject);
  }

  @GetMapping("/unit-analysis/{subject}")
  public JsonNode units(@PathVariable String subject) {
    return service.units(subject);
  }

  @GetMapping("/notes/{subject}")
  public JsonNode notes(@PathVariable String subject) {
    return service.notes(subject);
  }

  @PostMapping("/papers/upload")
  @ResponseStatus(HttpStatus.CREATED)
  public ObjectNode upload(@RequestBody ObjectNode b) {
    return service.upload(b);
  }

  @PostMapping("/papers/upload-pdf")
  @ResponseStatus(HttpStatus.CREATED)
  public ObjectNode pdf(@RequestBody ObjectNode b) {
    return service.pdf(b);
  }

  @DeleteMapping("/papers/{id}")
  public ObjectNode delete(@PathVariable String id) throws Exception {
    return service.delete(id);
  }

  @GetMapping("/mock-tests")
  public List<ObjectNode> tests(@RequestParam(defaultValue = "") String subject) {
    return service.tests(subject);
  }
}
