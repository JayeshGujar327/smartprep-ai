package in.smartprep.repository;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.io.*;
import java.nio.file.*;
import java.util.*;

/** Atomic local-file fallback for offline demonstrations. */
public final class LocalDocumentRepository implements DocumentRepository {
  private final Path root;
  private final ObjectMapper json = new ObjectMapper();

  public LocalDocumentRepository(Path root) {
    this.root = root;
  }

  @Override
  public List<ObjectNode> load(String type) throws IOException {
    var rows = new ArrayList<ObjectNode>();
    try (var files = Files.newDirectoryStream(root, type + "-*.json")) {
      for (Path p : files) rows.add((ObjectNode) json.readTree(p.toFile()));
    }
    return rows;
  }

  @Override
  public void save(String type, ObjectNode row) {
    try {
      Path temp = Files.createTempFile(root, type, ".tmp");
      try {
        json.writeValue(temp.toFile(), row);
        Files.move(
            temp,
            path(type, row.path("id").asText()),
            StandardCopyOption.ATOMIC_MOVE,
            StandardCopyOption.REPLACE_EXISTING);
      } finally {
        Files.deleteIfExists(temp);
      }
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }

  @Override
  public void remove(String type, String id) throws IOException {
    Files.deleteIfExists(path(type, id));
  }

  private Path path(String type, String id) {
    if (!id.matches("[A-Za-z0-9_-]{1,100}") || !type.matches("[a-z]+"))
      throw new IllegalArgumentException("Invalid record identifier");
    return root.resolve(type + "-" + id + ".json");
  }
}
