package org.foodbridge.service;

public interface AiService {
    int predictFreshnessScore(String foodImageBase64);
    int calculatePriorityScore(String category, long timeToExpiryHours);
    String chat(String message);
}
