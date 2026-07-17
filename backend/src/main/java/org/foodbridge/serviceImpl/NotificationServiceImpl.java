package org.foodbridge.serviceImpl;

import org.foodbridge.service.NotificationService;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class NotificationServiceImpl implements NotificationService {
    private final SimpMessagingTemplate messagingTemplate;

    public NotificationServiceImpl(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @Override
    public void sendNotification(String userId, String message) {
        messagingTemplate.convertAndSend("/queue/notifications/" + userId, message);
    }

    @Override
    public void broadcast(String message) {
        messagingTemplate.convertAndSend("/topic/broadcasts", message);
    }
}
