package org.foodbridge.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "donations")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Donation {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String donationId;

    @Column(nullable = false)
    private String donorId;

    private String ngoId;

    @Column(nullable = false)
    private String foodName;

    @Column(nullable = false)
    private String category;

    @Column(nullable = false)
    private String quantityDescription;

    private Double weightKg;
    
    @Column(nullable = false)
    private Integer peopleServedEstimate;

    @Column(nullable = false)
    private LocalDateTime preparedTime;

    @Column(nullable = false)
    private LocalDateTime expiryTime;

    private String specialInstructions;

    private Integer freshnessScore;
    private String qualityGrade;
    private Integer priorityScore;

    @Enumerated(EnumType.STRING)
    private DonationStatus currentStatus = DonationStatus.PENDING;

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
