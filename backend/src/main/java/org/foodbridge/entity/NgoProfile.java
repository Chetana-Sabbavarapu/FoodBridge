package org.foodbridge.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.domain.Persistable;

@Entity
@Table(name = "ngo_profiles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NgoProfile implements Persistable<String> {
    @Id
    private String ngoId; // Primary key matches User's userId

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "ngo_id")
    private User user;

    @Column(nullable = false)
    private String legalName;

    @Column(nullable = false, unique = true)
    private String registrationNumber;

    @Column(nullable = false)
    private String physicalAddress;

    private boolean verified = false;
    private String profileImageUrl;

    @Transient
    @Builder.Default
    private boolean isNew = true;

    @Override
    public String getId() {
        return ngoId;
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
