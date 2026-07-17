package org.foodbridge.repository;

import org.foodbridge.entity.DonorProfile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DonorProfileRepository extends JpaRepository<DonorProfile, String> {}
