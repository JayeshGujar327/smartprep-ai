package in.smartprep.controller;

import com.auth0.jwt.*;
import com.fasterxml.jackson.databind.node.*;
import in.smartprep.dto.Requests;
import in.smartprep.service.*;
import jakarta.validation.Valid;
import java.time.*;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class AccountsController {
  private final AccountsService service;

  public AccountsController(AccountsService service) {
    this.service = service;
  }

  @PostMapping("/auth/register")
  @ResponseStatus(HttpStatus.CREATED)
  public String register(@Valid @RequestBody Requests.Register b) {
    return service.register(Requests.json(b));
  }

  @PostMapping("/auth/login")
  public String login(@Valid @RequestBody Requests.Login b) {
    return service.login(Requests.json(b));
  }

  @GetMapping("/user/profile")
  public ObjectNode profile() {
    return service.profile();
  }

  @PutMapping("/user/profile")
  public ObjectNode update(@RequestBody ObjectNode b) {
    return service.update(b);
  }

  @GetMapping("/user/storage")
  public ObjectNode storage() {
    return service.storage();
  }

  @DeleteMapping("/user/storage/cache")
  public ObjectNode clear() {
    return service.clear();
  }

  @PostMapping("/user/change-password")
  public ObjectNode changePassword(@Valid @RequestBody Requests.Password b) {
    return service.changePassword(Requests.json(b));
  }

  @GetMapping("/user/sessions")
  public ObjectNode devices() {
    return service.devices();
  }

  @DeleteMapping("/user/sessions/{sessionId}")
  public ObjectNode revoke(@PathVariable String sessionId) {
    return service.revoke(sessionId);
  }

  @PostMapping("/user/sessions/revoke-others")
  public ObjectNode revokeOthers() {
    return service.revokeOthers();
  }

  @PostMapping("/user/disable")
  public ObjectNode disable() {
    return service.disable();
  }

  @DeleteMapping("/user/account")
  public ObjectNode delete() throws Exception {
    return service.delete();
  }
}
