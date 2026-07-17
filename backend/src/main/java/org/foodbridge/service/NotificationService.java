package org.foodbridge.service;

public interface NotificationService {
    void sendNotification(String userId, String message);
    void broadcast(String message);
}
