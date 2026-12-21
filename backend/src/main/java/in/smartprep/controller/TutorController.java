package in.smartprep.controller;

import com.fasterxml.jackson.databind.*;
import com.fasterxml.jackson.databind.node.*;
import in.smartprep.dto.Requests;
import in.smartprep.service.*;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.io.*;
import java.net.*;
import java.net.http.*;
import java.time.*;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class TutorController {
  private final TutorService service;

  public TutorController(TutorService service) {
    this.service = service;
  }

  @GetMapping("/ai-chat/telemetry")
  public ObjectNode summary() {
    return service.summary();
  }

  @GetMapping("/ai-notes/{topic}")
  public ObjectNode notes(@PathVariable String topic) throws Exception {
    return service.notes(topic);
  }

  @PostMapping("/ai-chat")
  public ObjectNode chat(@Valid @RequestBody Requests.Chat b) throws Exception {
    return service.chat(Requests.json(b));
  }

  @GetMapping("/ai-notes/stream/{topic}")
  public void notesStream(@PathVariable String topic, HttpServletResponse r) throws Exception {
    service.notesStream(topic, r);
  }

  @PostMapping("/ai-chat/stream")
  public void chatStream(@Valid @RequestBody Requests.Chat b, HttpServletResponse r)
      throws Exception {
    service.chatStream(Requests.json(b), r);
  }

  @PostMapping("/mock-tests/generate")
  @ResponseStatus(HttpStatus.CREATED)
  public ObjectNode quiz(@Valid @RequestBody Requests.Quiz b) {
    return service.quiz(Requests.json(b));
  }
}
