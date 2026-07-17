package org.foodbridge.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "donation_status_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DonationStatusLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long statusLogId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "donation_id", nullable = false)
    private Donation donation;

    @Column(nullable = false)
    private String status;

    private String changedByUserId;

    @Column(nullable = false)
    private LocalDateTime changedAt = LocalDateTime.now();

    private String remarks;
}
