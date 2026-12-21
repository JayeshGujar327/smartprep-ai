package in.smartprep.repository;

import com.fasterxml.jackson.databind.node.ObjectNode;
import java.io.IOException;
import java.util.List;

public interface DocumentRepository {
  List<ObjectNode> load(String collection) throws IOException;

  void save(String collection, ObjectNode value);

  void remove(String collection, String id) throws IOException;
}
