package org.foodbridge.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.domain.Persistable;

@Entity
@Table(name = "donor_profiles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DonorProfile implements Persistable<String> {
    @Id
    private String donorId; // Primary key matches User's userId

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "donor_id")
    private User user;

    @Column(nullable = false)
    private String organizationName;

    @Column(nullable = false)
    private String physicalAddress;

    private String profileImageUrl;

    @Transient
    @Builder.Default
    private boolean isNew = true;

    @Override
    public String getId() {
        return donorId;
    }

    @Override
    public boolean isNew() {
        return isNew;
    }

    @PostPersist
    @PostLoad
    protected void markNotNew() {
        this.isNew = false;
    }
}
