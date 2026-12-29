package my.demo.tatatertib;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
class CaseController {
    private final CaseWorkflow workflow;
    private final Forms forms;

    CaseController(CaseWorkflow workflow, Forms forms) {
        this.workflow = workflow;
        this.forms = forms;
    }

    @GetMapping("/forms")
    Map<String, List<Forms.Group>> schema() { return forms.schema; }

    @GetMapping("/cases")
    ResponseEntity<List<CaseRepository.Summary>> list() {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(workflow.list());
    }

    @PostMapping(path = "/cases", consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    CaseWorkflow.Detail create(@RequestBody Map<String, Object> values) { return workflow.create(values); }

    @GetMapping("/cases/{id}")
    ResponseEntity<CaseWorkflow.Detail> get(@PathVariable long id) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(workflow.detail(id));
    }

    @PutMapping(path = "/cases/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    CaseWorkflow.Detail save(@PathVariable long id, @RequestBody CaseWorkflow.Edit edit) {
        return workflow.save(id, edit);
    }

    @ExceptionHandler(WorkflowException.class)
    ResponseEntity<Map<String, String>> error(WorkflowException failure) {
        return ResponseEntity.status(failure.status).body(Map.of("message", failure.getMessage()));
    }
}
