package my.demo.tatatertib;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
class Forms {
    record Field(String key, String label, String type, List<String> options, boolean required) {}
    record Group(String title, List<Field> fields) {}

    final Map<String, List<Group>> schema;

    Forms(ObjectMapper mapper) throws IOException {
        try (var input = new ClassPathResource("forms.json").getInputStream()) {
            schema = mapper.readValue(input, new TypeReference<>() {});
        }
    }

    Map<String, String> clean(String tab, Map<String, Object> input) {
        if (input == null || !schema.containsKey(tab)) throw WorkflowException.bad("Data borang tidak sah.");
        var values = new LinkedHashMap<String, String>();
        for (var group : schema.get(tab)) {
            for (var field : group.fields()) {
                Object item = input.get(field.key());
                if (item != null && !(item instanceof String)) throw invalid(field);
                String value = item == null ? "" : ((String) item).strip();
                if (value.length() > (field.type().equals("textarea") ? 8000 : 250)) throw invalid(field);
                if (!value.isEmpty()) validate(field, value);
                values.put(field.key(), value);
            }
        }
        return values;
    }

    void required(String tab, Map<String, String> values) {
        for (var group : schema.get(tab)) {
            for (var field : group.fields()) {
                if (field.required() && values.getOrDefault(field.key(), "").isBlank()) {
                    throw WorkflowException.bad("Isi ruangan “" + field.label() + "”.");
                }
            }
        }
    }

    private void validate(Field field, String value) {
        switch (field.type()) {
            case "date" -> {
                if (!value.matches("[0-9]{4}-[0-9]{2}-[0-9]{2}")) throw invalid(field);
                try {
                    if (LocalDate.parse(value).getYear() < 1) throw invalid(field);
                } catch (DateTimeParseException failure) {
                    throw invalid(field);
                }
            }
            case "number" -> {
                if (!value.matches("[0-9]{1,5}")) throw invalid(field);
            }
            case "select" -> {
                if (!field.options().contains(value)) throw invalid(field);
            }
        }
    }

    private WorkflowException invalid(Field field) {
        return WorkflowException.bad("Semak nilai untuk “" + field.label() + "”.");
    }
}
