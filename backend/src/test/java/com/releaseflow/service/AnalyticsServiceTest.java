package com.releaseflow.service;

import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;

class AnalyticsServiceTest {

    private final AnalyticsService analyticsService = new AnalyticsService();

    @Test
    void returnsReadyWhenNoDefectsOrFailuresExist() {
        Map<String, Object> result = analyticsService.calculateReadiness("proj-1", 0, 0, 0, 0, 0, 0);
        assertEquals(100, result.get("score"));
        assertEquals("READY", result.get("verdict"));
    }

    @Test
    void blocksReleaseWhenCriticalBugIsOpen() {
        Map<String, Object> result = analyticsService.calculateReadiness("proj-1", 1, 0, 0, 0, 0, 0);
        assertEquals(75, result.get("score"));
        assertEquals("BLOCKED", result.get("verdict"));
    }

    @Test
    void clampsReadinessScoreAtZeroUnderHeavyDefectLoad() {
        Map<String, Object> result = analyticsService.calculateReadiness("proj-1", 5, 4, 2, 0, 3, 0);
        assertEquals(0, result.get("score"));
        assertEquals("BLOCKED", result.get("verdict"));
    }
}
