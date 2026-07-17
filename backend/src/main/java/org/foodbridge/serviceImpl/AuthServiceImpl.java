package org.foodbridge.serviceImpl;

import org.foodbridge.entity.DonorProfile;
import org.foodbridge.entity.NgoProfile;
import org.foodbridge.entity.Role;
import org.foodbridge.entity.User;
import org.foodbridge.repository.DonorProfileRepository;
import org.foodbridge.repository.NgoProfileRepository;
import org.foodbridge.repository.RoleRepository;
import org.foodbridge.repository.UserRepository;
import org.foodbridge.service.AuthService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final DonorProfileRepository donorProfileRepository;
    private final NgoProfileRepository ngoProfileRepository;

    public AuthServiceImpl(UserRepository userRepository, RoleRepository roleRepository,
                           PasswordEncoder passwordEncoder, DonorProfileRepository donorProfileRepository,
                           NgoProfileRepository ngoProfileRepository) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.donorProfileRepository = donorProfileRepository;
        this.ngoProfileRepository = ngoProfileRepository;
    }

    @Override
    @Transactional
    public User registerUser(String name, String email, String password, String phone, String roleName) {
        if ("ADMIN".equalsIgnoreCase(roleName) || "ROLE_ADMIN".equalsIgnoreCase(roleName)) {
            throw new IllegalArgumentException("Admin registration is not allowed.");
        }

        Role assignedRole = roleRepository.findByName("ROLE_" + roleName.toUpperCase())
                .orElseThrow(() -> new IllegalArgumentException("Invalid role."));

        User user = User.builder()
                .userId(java.util.UUID.randomUUID().toString())
                .email(email)
                .passwordHash(passwordEncoder.encode(password))
                .phoneNumber(phone)
                .role(assignedRole)
                .isActive(true) // Active immediately
                .createdAt(LocalDateTime.now())
                .build();

        User saved = userRepository.saveAndFlush(user);

        if ("DONOR".equalsIgnoreCase(roleName)) {
            DonorProfile donorProfile = DonorProfile.builder()
                    .donorId(saved.getUserId())
                    .user(saved)
                    .organizationName(name)
                    .physicalAddress("Address Placeholder")
                    .build();
            donorProfileRepository.save(donorProfile);
        } else if ("NGO".equalsIgnoreCase(roleName)) {
            NgoProfile ngoProfile = NgoProfile.builder()
                    .ngoId(saved.getUserId())
                    .user(saved)
                    .legalName(name)
                    .registrationNumber("REG-" + System.currentTimeMillis())
                    .physicalAddress("Address Placeholder")
                    .verified(true) // NGO approval set to true immediately
                    .build();
            ngoProfileRepository.save(ngoProfile);
        }

        return saved;
    }
}
