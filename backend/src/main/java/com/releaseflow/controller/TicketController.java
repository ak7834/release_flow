package com.releaseflow.controller;

import com.releaseflow.service.AuditLogService;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/tickets")
public class TicketController {

    private final ApplicationEventPublisher eventPublisher;

    public TicketController(ApplicationEventPublisher eventPublisher) {
        this.eventPublisher = eventPublisher;
    }

    @PatchMapping("/{ticketId}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'DEVELOPER', 'QA')")
    public ResponseEntity<Map<String, Object>> updateStatus(
            @PathVariable String ticketId,
            @RequestBody Map<String, String> payload,
            Authentication auth
    ) {
        String newStatus = payload.getOrDefault("status", "IN_PROGRESS");
        String oldStatus = payload.getOrDefault("previousStatus", "TODO");
        String role = auth.getAuthorities().stream()
                .findFirst()
                .map(Object::toString)
                .orElse("ROLE_DEVELOPER");

        if ("VERIFIED".equals(newStatus) && "ROLE_DEVELOPER".equals(role)) {
            return ResponseEntity.status(403).body(Map.of(
                    "error", "FORBIDDEN",
                    "message", "Developers cannot mark tickets VERIFIED; move to READY_FOR_QA instead."
            ));
        }

        eventPublisher.publishEvent(new AuditLogService.TicketUpdatedEvent(
                payload.getOrDefault("projectId", "proj-paycore"),
                ticketId,
                auth.getName(),
                role,
                "status",
                oldStatus,
                newStatus
        ));

        return ResponseEntity.ok(Map.of(
                "ticketId", ticketId,
                "status", newStatus,
                "auditLogged", true
        ));
    }
}
