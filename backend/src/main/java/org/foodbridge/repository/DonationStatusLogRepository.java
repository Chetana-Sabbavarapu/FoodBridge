package org.foodbridge.repository;

import org.foodbridge.entity.DonationStatusLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DonationStatusLogRepository extends JpaRepository<DonationStatusLog, Long> {}
