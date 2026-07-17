package org.foodbridge.service;

import org.foodbridge.dto.DonationRequest;
import org.foodbridge.entity.Donation;
import java.util.List;

public interface DonationService {
    Donation createDonation(DonationRequest request);
    List<Donation> getDonationHistory(String donorId);
    Donation acceptRequest(String donationId, String ngoId);
}
