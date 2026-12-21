package in.smartprep.repository;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.mongodb.client.MongoClient;
import java.io.IOException;
import java.util.*;
import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.*;

/** Spring Data MongoDB adapter, isolated collection names retain the legacy document shape. */
public final class MongoDocumentRepository implements DocumentRepository {
  private final MongoTemplate mongo;
  private final ObjectMapper json = new ObjectMapper();

  public MongoDocumentRepository(MongoClient client, String database) {
    mongo = new MongoTemplate(client, database);
  }

  @Override
  public List<ObjectNode> load(String collection) throws IOException {
    var rows = new ArrayList<ObjectNode>();
    for (Document d : mongo.findAll(Document.class, "spring_" + collection)) {
      d.remove("_id");
      rows.add((ObjectNode) json.readTree(d.toJson()));
    }
    return rows;
  }

  @Override
  public void save(String collection, ObjectNode value) {
    Document doc = Document.parse(value.toString());
    doc.put("_id", value.path("id").asText());
    mongo.save(doc, "spring_" + collection);
  }

  @Override
  public void remove(String collection, String id) {
    mongo.remove(Query.query(Criteria.where("_id").is(id)), "spring_" + collection);
  }
}
