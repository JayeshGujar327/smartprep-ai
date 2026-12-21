package in.smartprep;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.file.Files;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class ApiSecurityTest {
  @DynamicPropertySource
  static void config(DynamicPropertyRegistry registry) throws Exception {
    var dir = Files.createTempDirectory("smartprep-test");
    registry.add("DATA_DIR", dir::toString);
    registry.add("MONGO_URI", () -> "");
    registry.add("REDIS_ENABLED", () -> "false");
    registry.add("DEMO_ENABLED", () -> "false");
    registry.add("GEMINI_API_KEY", () -> "");
  }

  @Autowired MockMvc mvc;

  String register(String email) throws Exception {
    String json = "{\"name\":\"QA\",\"email\":\"" + email + "\",\"password\":\"test-password\"}";
    mvc.perform(post("/api/auth/register").contentType("application/json").content(json))
        .andExpect(status().isCreated());
    return mvc.perform(post("/api/auth/login").contentType("application/json").content(json))
        .andExpect(status().isOk())
        .andReturn()
        .getResponse()
        .getContentAsString();
  }

  @Test
  void authValidationAndPaperOwnership() throws Exception {
    mvc.perform(get("/api/user/profile")).andExpect(status().isUnauthorized());
    mvc.perform(
            post("/api/auth/register")
                .contentType("application/json")
                .content("{\"email\":\"invalid\",\"password\":\"x\"}"))
        .andExpect(status().isBadRequest());
    String a = register("owner@example.org"), b = register("other@example.org");
    String paper =
        mvc.perform(
                post("/api/papers/upload")
                    .header("Authorization", "Bearer " + a)
                    .contentType("application/json")
                    .content(
                        "{\"subject\":\"web technology\",\"content\":\"Q1. Explain Servlet"
                            + " lifecycle\",\"examYear\":\"2025\",\"examType\":\"End Sem\"}"))
            .andExpect(status().isCreated())
            .andReturn()
            .getResponse()
            .getContentAsString();
    String id = new ObjectMapper().readTree(paper).path("id").asText();
    assertFalse(id.isBlank());
    mvc.perform(delete("/api/papers/" + id).header("Authorization", "Bearer " + b))
        .andExpect(status().isForbidden());
    mvc.perform(delete("/api/papers/" + id).header("Authorization", "Bearer " + a))
        .andExpect(status().isOk());
    mvc.perform(get("/api/user/profile").header("Authorization", "Bearer " + a))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.user.password").doesNotExist());
  }
}
