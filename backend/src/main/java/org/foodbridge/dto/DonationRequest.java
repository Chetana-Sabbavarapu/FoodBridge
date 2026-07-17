package org.foodbridge.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class DonationRequest {
    @NotBlank
    private String foodName;
    @NotBlank
    private String category;
    @NotBlank
    private String quantityDescription;
    private Double weightKg;
    @NotNull
    private Integer peopleServedEstimate;
    @NotNull
    private LocalDateTime preparedTime;
    @NotNull
    private LocalDateTime expiryTime;
    private String specialInstructions;
}
