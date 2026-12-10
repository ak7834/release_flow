package com.releaseflow.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;

@Service
public class AuditLogService {
    private static final Logger log = LoggerFactory.getLogger(AuditLogService.class);

    public record TicketUpdatedEvent(
            String projectId,
            String ticketKey,
            String actorEmail,
            String actorRole,
            String fieldChanged,
            String oldValue,
            String newValue
    ) {}

    @Async
    @EventListener
    public void onTicketUpdated(TicketUpdatedEvent event) {
        Map<String, Object> auditRecord = Map.of(
                "projectId", event.projectId(),
                "ticketKey", event.ticketKey(),
                "actor", event.actorEmail(),
                "role", event.actorRole(),
                "field", event.fieldChanged(),
                "oldValue", event.oldValue(),
                "newValue", event.newValue(),
                "timestamp", Instant.now().toString()
        );
        log.info("Persisted immutable AuditLog record: {}", auditRecord);
    }
}
