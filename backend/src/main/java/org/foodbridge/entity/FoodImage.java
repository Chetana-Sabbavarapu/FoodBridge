package org.foodbridge.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "food_images")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FoodImage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long imageId;

    @Column(nullable = false)
    private String donationId;

    @Column(nullable = false)
    private String imageUrl;
}
