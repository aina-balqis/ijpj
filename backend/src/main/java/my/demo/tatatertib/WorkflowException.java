package my.demo.tatatertib;

import org.springframework.http.HttpStatus;

class WorkflowException extends RuntimeException {
    final HttpStatus status;

    WorkflowException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    static WorkflowException bad(String message) {
        return new WorkflowException(HttpStatus.BAD_REQUEST, message);
    }

    static WorkflowException conflict(String message) {
        return new WorkflowException(HttpStatus.CONFLICT, message);
    }
}
