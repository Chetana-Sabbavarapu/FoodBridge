package org.foodbridge.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long logId;

    private String triggeredByUserId;

    @Column(nullable = false)
    private String actionEvent;

    @Column(nullable = false)
    private String tableName;

    @Column(nullable = false)
    private String recordId;

    private String ipAddress;

    private LocalDateTime createdAt = LocalDateTime.now();
}
