package my.demo.tatatertib;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Repository
class CaseRepository {
    record Summary(long id, String reference, String name, String placement,
                   String stage, String route, OffsetDateTime updated) {}
    record Event(String detail, OffsetDateTime at) {}
    record Payload(Map<String, Map<String, String>> data,
                   Map<String, Map<String, Map<String, String>>> snapshots) {}
    record Case(long id, String stage, String route, int version, OffsetDateTime updated, Payload payload) {}

    private final JdbcClient jdbc;
    private final ObjectMapper mapper;

    CaseRepository(JdbcClient jdbc, ObjectMapper mapper) {
        this.jdbc = jdbc;
        this.mapper = mapper;
    }

    List<Summary> list() {
        return jdbc.sql("SELECT * FROM cases ORDER BY updated_at DESC, id DESC").query((rs, row) ->
            new Summary(rs.getLong("id"), rs.getString("reference"), rs.getString("officer"),
                rs.getString("placement"), rs.getString("stage"), rs.getString("route"),
                rs.getObject("updated_at", OffsetDateTime.class))
        ).list();
    }

    Case get(long id) {
        return jdbc.sql("SELECT * FROM cases WHERE id = :id").param("id", id).query((rs, row) ->
            new Case(id, rs.getString("stage"), rs.getString("route"), rs.getInt("version"),
                rs.getObject("updated_at", OffsetDateTime.class), deserialize(rs.getString("payload")))
        ).optional().orElseThrow(() -> new WorkflowException(HttpStatus.NOT_FOUND, "Kes tidak ditemui."));
    }

    long insert(Payload payload, OffsetDateTime now) {
        var holder = new GeneratedKeyHolder();
        try {
            profileParams(jdbc.sql("""
                INSERT INTO cases (reference, ref_key, officer, placement, stage, route, payload, version, updated_at)
                VALUES (:ref, :key, :name, :placement, 'p35', '', :payload, 1, :now)
                """), payload).param("now", now).update(holder, "id");
        } catch (DuplicateKeyException e) {
            throw WorkflowException.conflict("No. rujukan itu sudah digunakan.");
        }
        return holder.getKey().longValue();
    }

    void update(Case original, Payload payload, String stage, String route, OffsetDateTime now) {
        try {
            int count = profileParams(jdbc.sql("""
                UPDATE cases
                SET reference = :ref, ref_key = :key, officer = :name, placement = :placement,
                    stage = :stage, route = :route, payload = :payload,
                    version = version + 1, updated_at = :now
                WHERE id = :id AND version = :version
                """), payload).param("stage", stage).param("route", route).param("now", now)
                .param("id", original.id()).param("version", original.version()).update();
            if (count == 0) throw WorkflowException.conflict("Kes sudah berubah. Muat semula sebelum menyimpan.");
        } catch (DuplicateKeyException e) {
            throw WorkflowException.conflict("No. rujukan itu sudah digunakan.");
        }
    }

    List<Event> events(long id) {
        return jdbc.sql("SELECT detail, occurred_at FROM case_events WHERE case_id = :id ORDER BY id DESC")
            .param("id", id).query((rs, row) ->
                new Event(rs.getString("detail"), rs.getObject("occurred_at", OffsetDateTime.class))
            ).list();
    }

    void log(long id, String text, OffsetDateTime now) {
        jdbc.sql("INSERT INTO case_events (case_id, detail, occurred_at) VALUES (:id, :detail, :now)")
            .param("id", id).param("detail", text).param("now", now.withOffsetSameInstant(ZoneOffset.UTC)).update();
    }

    private JdbcClient.StatementSpec profileParams(JdbcClient.StatementSpec sql, Payload payload) {
        var profile = payload.data().get("profile");
        var reference = profile.get("reference");
        return sql.param("ref", reference).param("key", reference.toLowerCase(Locale.ROOT))
            .param("name", profile.get("name")).param("placement", profile.get("placement"))
            .param("payload", serialize(payload));
    }

    private String serialize(Payload payload) {
        try { return mapper.writeValueAsString(payload); }
        catch (JsonProcessingException e) { throw new IllegalStateException("Rekod gagal disediakan.", e); }
    }

    private Payload deserialize(String text) {
        try { return mapper.readValue(text, Payload.class); }
        catch (JsonProcessingException e) { throw new IllegalStateException("Rekod gagal dibaca.", e); }
    }
}
