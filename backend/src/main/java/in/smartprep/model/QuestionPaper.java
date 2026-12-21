package in.smartprep.model;

import com.fasterxml.jackson.annotation.JsonInclude;

/** Stable paper metadata and content; owner is nullable for imported/shared papers. */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record QuestionPaper(
    String id,
    String subject,
    String examYear,
    String examType,
    String content,
    String fileName,
    String createdAt,
    String ownerId) {
  public QuestionPaper {
    if (id == null || id.isBlank() || content == null || content.isBlank())
      throw new IllegalArgumentException("Paper ID and content required");
  }
}
