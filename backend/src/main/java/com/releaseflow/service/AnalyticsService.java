package com.releaseflow.service;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class AnalyticsService {

    /**
     * Computes Release Readiness Score (0-100%) cached in Redis per project.
     * Synchronized with frontend computeReleaseReadiness() formula.
     */
    @Cacheable(value = "releaseReadiness", key = "#projectId")
    public Map<String, Object> calculateReadiness(
            String projectId,
            int criticalOpenBugs,
            int highOpenBugs,
            int mediumOpenBugs,
            int lowOpenBugs,
            int failedTests,
            int pendingTests
    ) {
        int rawScore = 100
                - (criticalOpenBugs * 25)
                - (highOpenBugs * 10)
                - (mediumOpenBugs * 4)
                - lowOpenBugs
                - (failedTests * 15)
                - (pendingTests * 2);

        int boundedScore = Math.max(0, Math.min(100, rawScore));
        String verdict;
        if (criticalOpenBugs > 0 || failedTests > 0 || boundedScore < 65) {
            verdict = "BLOCKED";
        } else if (boundedScore < 85 || pendingTests > 0) {
            verdict = "CAUTION";
        } else {
            verdict = "READY";
        }

        return Map.of(
                "projectId", projectId,
                "score", boundedScore,
                "verdict", verdict,
                "criticalOpenBugs", criticalOpenBugs,
                "failedTests", failedTests
        );
    }
}
