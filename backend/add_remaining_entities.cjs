const fs = require('fs');
const path = require('path');

const root = 'C:\\Users\\Chaitu\\OneDrive\\Desktop\\FoodBridge\\backend';

function write(filePath, content) {
  const fullPath = path.join(root, filePath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(fullPath, content.trim() + '\n');
  console.log(`Created: ${filePath}`);
}

console.log('Writing remaining JPA Entities and Repositories for MySQL...');

// 1. Location.java
write('src/main/java/org/foodbridge/entity/Location.java', `
package org.foodbridge.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "locations")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Location {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long locationId;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(nullable = false)
    private String formattedAddress;

    private String postalCode;
    private String city;
}
`);

// 2. DonorProfile.java
write('src/main/java/org/foodbridge/entity/DonorProfile.java', `
package org.foodbridge.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "donor_profiles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DonorProfile {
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
}
`);

// 3. NgoProfile.java
write('src/main/java/org/foodbridge/entity/NgoProfile.java', `
package org.foodbridge.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "ngo_profiles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NgoProfile {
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
}
`);

// 4. DonationStatusLog.java
write('src/main/java/org/foodbridge/entity/DonationStatusLog.java', `
package org.foodbridge.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "donation_status_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DonationStatusLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long statusLogId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "donation_id", nullable = false)
    private Donation donation;

    @Column(nullable = false)
    private String status;

    private String changedByUserId;

    @Column(nullable = false)
    private LocalDateTime changedAt = LocalDateTime.now();

    private String remarks;
}
`);

// 5. Notification.java
write('src/main/java/org/foodbridge/entity/Notification.java', `
package org.foodbridge.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long notificationId;

    @Column(nullable = false)
    private String userId;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String message;

    @Column(nullable = false)
    private String type;

    private boolean isRead = false;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
`);

// 6. Complaint.java
write('src/main/java/org/foodbridge/entity/Complaint.java', `
package org.foodbridge.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "complaints")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Complaint {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long complaintId;

    @Column(nullable = false)
    private String donationId;

    @Column(nullable = false)
    private String reporterUserId;

    @Column(nullable = false)
    private String reportedUserId;

    @Column(nullable = false)
    private String reason;

    @Column(nullable = false)
    private String status = "OPEN"; // OPEN, RESOLVED, etc

    private String resolutionText;

    private LocalDateTime createdAt = LocalDateTime.now();
}
`);

// 7. TrustScore.java
write('src/main/java/org/foodbridge/entity/TrustScore.java', `
package org.foodbridge.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "trust_scores")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TrustScore {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long scoreId;

    @Column(nullable = false)
    private String userId;

    @Column(nullable = false)
    private Integer scoreValue = 85;

    @Column(nullable = false)
    private Integer changeDelta;

    @Column(nullable = false)
    private String reason;

    private LocalDateTime updatedAt = LocalDateTime.now();
}
`);

// 8. Certificate.java
write('src/main/java/org/foodbridge/entity/Certificate.java', `
package org.foodbridge.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "certificates")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Certificate {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String certificateId;

    @Column(nullable = false, unique = true)
    private String donationId;

    @Column(nullable = false)
    private String donorId;

    @Column(nullable = false)
    private String hashSignature;

    private LocalDateTime issuedAt = LocalDateTime.now();
}
`);

// 9. FoodImage.java
write('src/main/java/org/foodbridge/entity/FoodImage.java', `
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
`);

// 10. AuditLog.java
write('src/main/java/org/foodbridge/entity/AuditLog.java', `
package org.foodbridge.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long logId;

    private String triggeredByUserId;

    @Column(nullable = false)
    private String actionEvent;

    @Column(nullable = false)
    private String tableName;

    @Column(nullable = false)
    private String recordId;

    private String ipAddress;

    private LocalDateTime createdAt = LocalDateTime.now();
}
`);

// 11. Write Repositories
write('src/main/java/org/foodbridge/repository/LocationRepository.java', `
package org.foodbridge.repository;

import org.foodbridge.entity.Location;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LocationRepository extends JpaRepository<Location, Long> {}
`);

write('src/main/java/org/foodbridge/repository/DonorProfileRepository.java', `
package org.foodbridge.repository;

import org.foodbridge.entity.DonorProfile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DonorProfileRepository extends JpaRepository<DonorProfile, String> {}
`);

// Overwriting NgoProfileRepository to extend JpaRepository
write('src/main/java/org/foodbridge/repository/NgoProfileRepository.java', `
package org.foodbridge.repository;

import org.foodbridge.entity.NgoProfile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NgoProfileRepository extends JpaRepository<NgoProfile, String> {}
`);

write('src/main/java/org/foodbridge/repository/DonationStatusLogRepository.java', `
package org.foodbridge.repository;

import org.foodbridge.entity.DonationStatusLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DonationStatusLogRepository extends JpaRepository<DonationStatusLog, Long> {}
`);

write('src/main/java/org/foodbridge/repository/NotificationRepository.java', `
package org.foodbridge.repository;

import org.foodbridge.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationRepository extends JpaRepository<Notification, Long> {}
`);

write('src/main/java/org/foodbridge/repository/ComplaintRepository.java', `
package org.foodbridge.repository;

import org.foodbridge.entity.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {}
`);

write('src/main/java/org/foodbridge/repository/TrustScoreRepository.java', `
package org.foodbridge.repository;

import org.foodbridge.entity.TrustScore;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TrustScoreRepository extends JpaRepository<TrustScore, Long> {}
`);

write('src/main/java/org/foodbridge/repository/CertificateRepository.java', `
package org.foodbridge.repository;

import org.foodbridge.entity.Certificate;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CertificateRepository extends JpaRepository<Certificate, String> {}
`);

write('src/main/java/org/foodbridge/repository/FoodImageRepository.java', `
package org.foodbridge.repository;

import org.foodbridge.entity.FoodImage;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FoodImageRepository extends JpaRepository<FoodImage, Long> {}
`);

write('src/main/java/org/foodbridge/repository/AuditLogRepository.java', `
package org.foodbridge.repository;

import org.foodbridge.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {}
`);

// 12. Overwrite UserDetailsServiceImpl to use the real Jpa NgoProfileRepository
write('src/main/java/org/foodbridge/security/UserDetailsServiceImpl.java', `
package org.foodbridge.security;

import org.foodbridge.entity.User;
import org.foodbridge.entity.NgoProfile;
import org.foodbridge.repository.UserRepository;
import org.foodbridge.repository.NgoProfileRepository;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import java.util.Collections;

@Service
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UserRepository userRepository;
    private final NgoProfileRepository ngoProfileRepository;

    public UserDetailsServiceImpl(UserRepository userRepository, NgoProfileRepository ngoProfileRepository) {
        this.userRepository = userRepository;
        this.ngoProfileRepository = ngoProfileRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));

        if (!user.isActive()) {
            throw new LockedException("Your account is locked.");
        }

        if ("ROLE_NGO".equals(user.getRole().getName())) {
            boolean isVerified = ngoProfileRepository.findById(user.getUserId())
                    .map(NgoProfile::isVerified)
                    .orElse(false);
            if (!isVerified) {
                throw new DisabledException("NGO profile is awaiting admin approval.");
            }
        }

        return new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getPasswordHash(),
                Collections.singletonList(new SimpleGrantedAuthority(user.getRole().getName()))
        );
    }
}
`);

// 13. Overwrite application.yml to configure MySQL 8+ on port 8085 and HikariCP
write('src/main/resources/application.yml', `
server:
  port: 8085

spring:
  datasource:
    url: jdbc:mysql://localhost:3306/foodbridge_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
    username: root
    password: password
    driver-class-name: com.mysql.cj.jdbc.Driver
    hikari:
      maximum-pool-size: 10
      minimum-idle: 5
      idle-timeout: 300000
      connection-timeout: 20000
      max-lifetime: 1200000
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MySQL8Dialect
  mail:
    host: smtp.gmail.com
    port: 587
    username: test@gmail.com
    password: password
    properties:
      mail:
        smtp:
          auth: true
          starttls:
            enable: true
            required: true

foodbridge:
  jwtSecret: SecretKeyToValidateSignatureOfJWTPrivateClaimsMustBeLongerThan256Bits
  jwtExpirationMs: 900000
  jwtRefreshExpirationMs: 604800000

google:
  maps:
    api:
      key: AIzaSyFakeApiKeyForMaps
  gemini:
    api:
      key: FakeGeminiApiKeyForFreshnessVision
`);

console.log('Database Migration to MySQL completed successfully!');
