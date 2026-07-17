package org.foodbridge.controller;

import org.foodbridge.dto.LoginRequest;
import org.foodbridge.dto.JwtResponse;
import org.foodbridge.entity.User;
import org.foodbridge.entity.NgoProfile;
import org.foodbridge.repository.UserRepository;
import org.foodbridge.repository.DonorProfileRepository;
import org.foodbridge.repository.NgoProfileRepository;
import org.foodbridge.security.JwtTokenProvider;
import org.foodbridge.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/api/v1/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthService authService;
    private final UserRepository userRepository;
    private final DonorProfileRepository donorProfileRepository;
    private final NgoProfileRepository ngoProfileRepository;

    public AuthController(AuthenticationManager authenticationManager, JwtTokenProvider jwtTokenProvider,
                          AuthService authService, UserRepository userRepository,
                          DonorProfileRepository donorProfileRepository, NgoProfileRepository ngoProfileRepository) {
        this.authenticationManager = authenticationManager;
        this.jwtTokenProvider = jwtTokenProvider;
        this.authService = authService;
        this.userRepository = userRepository;
        this.donorProfileRepository = donorProfileRepository;
        this.ngoProfileRepository = ngoProfileRepository;
    }

    @GetMapping("/welcome")
    public ResponseEntity<Map<String, String>> welcome() {
        return ResponseEntity.ok(Map.of(
            "status", "online",
            "message", "FoodBridge SQLite REST API is active and online!",
            "database", "SQLite"
        ));
    }

    @GetMapping("/db-preview")
    public ResponseEntity<Map<String, Object>> dbPreview() {
        return ResponseEntity.ok(Map.of(
            "databaseType", "SQLite",
            "usersCount", userRepository.count(),
            "users", userRepository.findAll().stream().map(u -> Map.of(
                "userId", u.getUserId() != null ? u.getUserId() : "",
                "email", u.getEmail() != null ? u.getEmail() : "",
                "role", u.getRole() != null ? u.getRole().getName() : "None",
                "phone", u.getPhoneNumber() != null ? u.getPhoneNumber() : "",
                "active", u.isActive(),
                "createdAt", u.getCreatedAt() != null ? u.getCreatedAt().toString() : ""
            )).toList(),
            "donorsCount", donorProfileRepository.count(),
            "donors", donorProfileRepository.findAll().stream().map(d -> Map.of(
                "donorId", d.getDonorId() != null ? d.getDonorId() : "",
                "organizationName", d.getOrganizationName() != null ? d.getOrganizationName() : "",
                "physicalAddress", d.getPhysicalAddress() != null ? d.getPhysicalAddress() : ""
            )).toList(),
            "ngosCount", ngoProfileRepository.count(),
            "ngos", ngoProfileRepository.findAll().stream().map(n -> Map.of(
                "ngoId", n.getNgoId() != null ? n.getNgoId() : "",
                "legalName", n.getLegalName() != null ? n.getLegalName() : "",
                "registrationNumber", n.getRegistrationNumber() != null ? n.getRegistrationNumber() : "",
                "physicalAddress", n.getPhysicalAddress() != null ? n.getPhysicalAddress() : "",
                "verified", n.isVerified()
            )).toList()
        ));
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> register(@RequestParam String name, @RequestParam String email,
                                                        @RequestParam String password, @RequestParam String phone,
                                                        @RequestParam String role) {
        try {
            authService.registerUser(name, email, password, phone, role);
            return ResponseEntity.ok(Map.of("message", "Registration completed successfully. Please sign in."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        try {
            // 1. Look up user by email first to check if they exist
            User user = userRepository.findByEmail(loginRequest.getEmail()).orElse(null);
            if (user == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Invalid email"));
            }

            // 2. Check if email is verified/active
            if (!user.isActive()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Email not verified"));
            }



            // 4. Authenticate via Spring Security (verifies the password with BCrypt)
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword())
            );

            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            String access = jwtTokenProvider.generateAccessToken(userDetails);
            String refresh = jwtTokenProvider.generateRefreshToken(userDetails);

            String name = "User";
            if (user.getRole().getName().equals("ROLE_DONOR")) {
                name = donorProfileRepository.findById(user.getUserId())
                        .map(d -> d.getOrganizationName()).orElse("Donor User");
            } else if (user.getRole().getName().equals("ROLE_NGO")) {
                name = ngoProfileRepository.findById(user.getUserId())
                        .map(n -> n.getLegalName()).orElse("NGO Representative");
            } else if (user.getRole().getName().equals("ROLE_ADMIN")) {
                name = "Super Admin";
            }

            return ResponseEntity.ok(new JwtResponse(
                    access,
                    refresh,
                    userDetails.getUsername(),
                    user.getRole().getName(),
                    user.getUserId(),
                    name
            ));

        } catch (org.springframework.security.authentication.BadCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Invalid password"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Authentication failed"));
        }
    }
}
