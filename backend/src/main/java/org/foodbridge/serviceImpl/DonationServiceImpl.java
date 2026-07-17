package org.foodbridge.serviceImpl;

import org.foodbridge.dto.DonationRequest;
import org.foodbridge.entity.Donation;
import org.foodbridge.entity.DonationStatus;
import org.foodbridge.repository.DonationRepository;
import org.foodbridge.service.AiService;
import org.foodbridge.service.DonationService;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class DonationServiceImpl implements DonationService {

    private final DonationRepository donationRepository;
    private final AiService aiService;

    public DonationServiceImpl(DonationRepository donationRepository, AiService aiService) {
        this.donationRepository = donationRepository;
        this.aiService = aiService;
    }

    @Override
    public Donation createDonation(DonationRequest request) {
        int freshness = aiService.predictFreshnessScore("");
        int priority = aiService.calculatePriorityScore(request.getCategory(), 6);

        Donation donation = Donation.builder()
                .foodName(request.getFoodName())
                .category(request.getCategory())
                .quantityDescription(request.getQuantityDescription())
                .weightKg(request.getWeightKg())
                .peopleServedEstimate(request.getPeopleServedEstimate())
                .preparedTime(request.getPreparedTime())
                .expiryTime(request.getExpiryTime())
                .specialInstructions(request.getSpecialInstructions())
                .freshnessScore(freshness)
                .qualityGrade("A")
                .priorityScore(priority)
                .currentStatus(DonationStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .build();

        return donationRepository.save(donation);
    }

    @Override
    public List<Donation> getDonationHistory(String donorId) {
        return donationRepository.findByDonorId(donorId);
    }

    @Override
    public Donation acceptRequest(String donationId, String ngoId) {
        Donation donation = donationRepository.findById(donationId).orElseThrow();
        donation.setNgoId(ngoId);
        donation.setCurrentStatus(DonationStatus.ACCEPTED);
        return donationRepository.save(donation);
    }
}
