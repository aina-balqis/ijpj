package my.demo.tatatertib;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
class CaseWorkflow {
    record Edit(String tab, Map<String, Object> values, int version, boolean advance) {}
    record Detail(long id, String stage, String route, int version, OffsetDateTime updated,
                  Map<String, Map<String, String>> data,
                  Map<String, Map<String, Map<String, String>>> snapshots,
                  List<CaseRepository.Event> events) {}

    private static final Set<String> COMMON = Set.of("profile", "evidence");
    private static final Set<String> TERMINAL = Set.of("closed", "decided");
    private final CaseRepository repository;
    private final Forms forms;

    CaseWorkflow(CaseRepository repository, Forms forms) {
        this.repository = repository;
        this.forms = forms;
    }

    List<CaseRepository.Summary> list() { return repository.list(); }

    @Transactional(readOnly = true)
    Detail detail(long id) {
        var record = repository.get(id);
        return new Detail(id, record.stage(), record.route(), record.version(), record.updated(),
            record.payload().data(), record.payload().snapshots(), repository.events(id));
    }

    @Transactional
    Detail create(Map<String, Object> input) {
        var profile = forms.clean("profile", input);
        forms.required("profile", profile);
        var now = OffsetDateTime.now(ZoneOffset.UTC);
        long id = repository.insert(new CaseRepository.Payload(Map.of("profile", profile), Map.of()), now);
        repository.log(id, "Kes didaftarkan untuk penentuan P35", now);
        return detail(id);
    }

    @Transactional
    Detail save(long id, Edit edit) {
        var record = repository.get(id);
        if (edit.version() != record.version()) {
            throw WorkflowException.conflict("Kes sudah berubah. Muat semula sebelum menyimpan.");
        }
        String tab = edit.tab();
        String stage = record.stage();
        String route = record.route();
        if (tab == null || !forms.schema.containsKey(tab) || !isEditable(tab, stage)) {
            throw new WorkflowException(HttpStatus.UNPROCESSABLE_ENTITY, "Bahagian ini dalam mod baca sahaja.");
        }

        var data = new LinkedHashMap<>(record.payload().data());
        var snapshots = new LinkedHashMap<>(record.payload().snapshots());
        var values = forms.clean(tab, edit.values());
        data.put(tab, values);
        if (tab.equals("profile")) forms.required(tab, values);
        checkDates(tab, data);

        String event = null;
        if (edit.advance()) {
            if (!tab.equals(stage)) throw WorkflowException.bad("Sahkan melalui borang peringkat semasa.");
            forms.required(tab, values);
            switch (stage) {
                case "p35" -> {
                    require(at(data, "evidence", "facts"), "Isi latar belakang kes dalam Fakta dan bukti.");
                    route = values.get("route");
                    stage = "review";
                    event = "Penentuan P35 direkodkan. Laluan " + route;
                }
                case "review" -> {
                    if ("Wujud".equals(values.get("finding"))) {
                        stage = "charge";
                        data.put("charge", Map.of("text", values.get("draftCharge")));
                        event = "Penemuan " + route + ": wujud";
                    } else {
                        stage = "closed";
                        event = "Penemuan " + route + ": tidak wujud. Kes ditutup dalam demo.";
                    }
                }
                case "charge" -> {
                    stage = "response";
                    event = "Surat pertuduhan dan bukti penerimaan direkodkan";
                }
                case "response" -> {
                    checkResponse(values);
                    stage = "hearing";
                    event = "Status representasi disahkan untuk pertimbangan LTT";
                }
                case "hearing" -> {
                    if ("Bersalah".equals(values.get("verdict"))) {
                        require(values.get("sanction"), "Isi butiran hukuman yang telah diputuskan.");
                    }
                    if ("Tidak bersalah".equals(values.get("verdict")) && !values.get("sanction").isBlank()) {
                        throw WorkflowException.bad("Kosongkan ruangan hukuman jika keputusan yang direkodkan ialah tidak bersalah.");
                    }
                    stage = "decided";
                    event = "Keputusan LTT direkodkan. Rekod makluman keputusan dibuka.";
                }
                default -> throw WorkflowException.bad("Peringkat ini tidak boleh disahkan.");
            }
            snapshots.put(tab, new LinkedHashMap<>(data));
        } else if (tab.equals("notice") && !values.equals(record.payload().data().get(tab))) {
            event = "Makluman keputusan atau susulan rayuan dikemas kini";
        }

        var now = OffsetDateTime.now(ZoneOffset.UTC);
        repository.update(record, new CaseRepository.Payload(data, snapshots), stage, route, now);
        if (event != null) repository.log(id, event, now);
        return detail(id);
    }

    private boolean isEditable(String tab, String stage) {
        return tab.equals(stage) || (COMMON.contains(tab) && !TERMINAL.contains(stage))
            || ("notice".equals(tab) && "decided".equals(stage));
    }

    private void checkDates(String tab, Map<String, Map<String, String>> data) {
        switch (tab) {
            case "review" -> order(data, "p35", "date", tab, "date", "Tarikh penemuan mendahului keputusan P35.");
            case "charge" -> {
                order(data, "review", "date", tab, "issued", "Tarikh surat pertuduhan mendahului penemuan.");
                order(data, tab, "issued", tab, "received", "Tarikh penerimaan mendahului tarikh surat.");
            }
            case "response" -> {
                order(data, "charge", "received", tab, "due", "Tarikh akhir representasi mendahului penerimaan surat.");
                order(data, "charge", "received", tab, "responseDate", "Representasi mendahului penerimaan surat.");
            }
            case "hearing" -> {
                if ("Diterima".equals(at(data, "response", "response"))) {
                    order(data, "response", "responseDate", tab, "date", "Keputusan LTT mendahului representasi.");
                } else {
                    var date = at(data, tab, "date");
                    if (!date.isBlank() && date.compareTo(at(data, "response", "due")) <= 0) {
                        throw WorkflowException.bad("Tarikh keputusan LTT mesti selepas tarikh akhir representasi yang disahkan.");
                    }
                }
            }
            case "notice" -> {
                order(data, "hearing", "date", tab, "issued", "Tarikh surat keputusan mendahului keputusan LTT.");
                order(data, tab, "issued", tab, "received", "Tarikh penerimaan mendahului tarikh surat keputusan.");
                order(data, tab, "received", tab, "appealDue", "Tarikh akhir rayuan mendahului penerimaan keputusan.");
                order(data, tab, "received", tab, "appealDate", "Tarikh rayuan mendahului penerimaan keputusan.");
            }
        }
    }

    private void checkResponse(Map<String, String> values) {
        switch (values.get("response")) {
            case "Menunggu" -> throw WorkflowException.bad("Representasi masih menunggu.");
            case "Diterima" -> {
                require(values.get("responseDate"), "Isi tarikh representasi.");
                require(values.get("responseText"), "Isi ringkasan representasi.");
            }
            default -> {
                var today = LocalDate.now(ZoneId.of("Asia/Kuala_Lumpur"));
                if (!LocalDate.parse(values.get("due")).isBefore(today)) {
                    throw WorkflowException.bad("Tarikh akhir representasi belum berlalu.");
                }
                if (List.of("responseDate", "responseText", "responseRef").stream().anyMatch(key -> !values.get(key).isBlank())) {
                    throw WorkflowException.bad("Kosongkan butiran representasi jika tiada representasi diterima.");
                }
            }
        }
    }

    private void require(String value, String message) {
        if (value == null || value.isBlank()) throw WorkflowException.bad(message);
    }

    private void order(Map<String, Map<String, String>> data, String earlierTab, String earlierKey,
                       String laterTab, String laterKey, String message) {
        var earlier = at(data, earlierTab, earlierKey);
        var later = at(data, laterTab, laterKey);
        if (!earlier.isBlank() && !later.isBlank() && earlier.compareTo(later) > 0) throw WorkflowException.bad(message);
    }

    private String at(Map<String, Map<String, String>> data, String tab, String key) {
        return data.getOrDefault(tab, Map.of()).getOrDefault(key, "");
    }
}
