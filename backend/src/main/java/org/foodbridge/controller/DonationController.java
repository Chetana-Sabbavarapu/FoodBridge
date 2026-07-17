package org.foodbridge.controller;

import org.foodbridge.dto.DonationRequest;
import org.foodbridge.entity.Donation;
import org.foodbridge.service.DonationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/donations")
@CrossOrigin(origins = "*")
public class DonationController {

    private final DonationService donationService;

    public DonationController(DonationService donationService) {
        this.donationService = donationService;
    }

    @PostMapping("/submit")
    public ResponseEntity<Donation> submit(@RequestBody DonationRequest request) {
        return new ResponseEntity<>(donationService.createDonation(request), HttpStatus.CREATED);
    }

    @GetMapping("/history")
    public ResponseEntity<List<Donation>> getHistory(@RequestParam String donorId) {
        return ResponseEntity.ok(donationService.getDonationHistory(donorId));
    }
}
