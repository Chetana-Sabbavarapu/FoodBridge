package org.foodbridge.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "complaints")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Complaint {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long complaintId;

    @Column(nullable = false)
    private String donationId;

    @Column(nullable = false)
    private String reporterUserId;

    @Column(nullable = false)
    private String reportedUserId;

    @Column(nullable = false)
    private String reason;

    @Column(nullable = false)
    private String status = "OPEN"; // OPEN, RESOLVED, etc

    private String resolutionText;

    private LocalDateTime createdAt = LocalDateTime.now();
}
