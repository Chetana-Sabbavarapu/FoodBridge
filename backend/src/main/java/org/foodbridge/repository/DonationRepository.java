package org.foodbridge.repository;

import org.foodbridge.entity.Donation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DonationRepository extends JpaRepository<Donation, String> {
    List<Donation> findByDonorId(String donorId);
}
