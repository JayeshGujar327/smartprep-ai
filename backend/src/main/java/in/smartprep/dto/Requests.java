package in.smartprep.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import jakarta.validation.constraints.*;
import java.util.List;

public final class Requests {
  private static final ObjectMapper JSON =
      new ObjectMapper()
          .setSerializationInclusion(com.fasterxml.jackson.annotation.JsonInclude.Include.NON_NULL);

  private Requests() {}

  public static ObjectNode json(Object request) {
    return JSON.valueToTree(request);
  }

  @JsonIgnoreProperties(ignoreUnknown = true)
  public record Register(
      @Size(max = 100) String name,
      @NotBlank @Email String email,
      @NotBlank @Size(min = 6, max = 72) String password) {}

  @JsonIgnoreProperties(ignoreUnknown = true)
  public record Login(@NotBlank @Email String email, @NotBlank @Size(max = 72) String password) {}

  @JsonIgnoreProperties(ignoreUnknown = true)
  public record Password(
      @NotBlank String currentPassword,
      @NotBlank @Size(min = 6, max = 72) String newPassword,
      String confirmPassword) {}

  @JsonIgnoreProperties(ignoreUnknown = true)
  public record Chat(
      @NotBlank @Size(min = 2, max = 1800) String message,
      String subject,
      String answerMode,
      @Size(max = 200) List<com.fasterxml.jackson.databind.JsonNode> history) {}

  @JsonIgnoreProperties(ignoreUnknown = true)
  public record Quiz(String subject, @Size(max = 400) String topic, Integer count) {}
}
