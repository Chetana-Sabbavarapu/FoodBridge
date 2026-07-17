package org.foodbridge.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "trust_scores")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TrustScore {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long scoreId;

    @Column(nullable = false)
    private String userId;

    @Column(nullable = false)
    private Integer scoreValue = 85;

    @Column(nullable = false)
    private Integer changeDelta;

    @Column(nullable = false)
    private String reason;

    private LocalDateTime updatedAt = LocalDateTime.now();
}
