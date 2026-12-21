package in.smartprep.exception;

import in.smartprep.Failure;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice
public class ApiExceptionHandler {
  @ExceptionHandler(Failure.class)
  ResponseEntity<?> failure(Failure e, HttpServletRequest req) {
    return response(e.status, e.getMessage(), req);
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  ResponseEntity<?> validation(MethodArgumentNotValidException e, HttpServletRequest req) {
    var err = e.getBindingResult().getFieldError();
    return response(
        400, err == null ? "Invalid request" : err.getField() + " " + err.getDefaultMessage(), req);
  }

  @ExceptionHandler(HttpMessageNotReadableException.class)
  ResponseEntity<?> invalid(HttpServletRequest req) {
    return response(400, "Invalid JSON request", req);
  }

  private ResponseEntity<?> response(int code, String message, HttpServletRequest req) {
    return ResponseEntity.status(code)
        .body(
            req.getRequestURI().startsWith("/api/auth/")
                ? message
                : Map.of("message", message, "success", false));
  }
}
