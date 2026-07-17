package org.foodbridge.config;

import org.foodbridge.entity.Role;
import org.foodbridge.entity.User;
import org.foodbridge.repository.RoleRepository;
import org.foodbridge.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public DatabaseSeeder(UserRepository userRepository, RoleRepository roleRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        if (roleRepository.count() == 0) {
            Role admin = new Role();
            admin.setName("ROLE_ADMIN");
            admin.setDescription("Admin role");
            roleRepository.save(admin);

            Role donor = new Role();
            donor.setName("ROLE_DONOR");
            donor.setDescription("Donor role");
            roleRepository.save(donor);

            Role ngo = new Role();
            ngo.setName("ROLE_NGO");
            ngo.setDescription("NGO role");
            roleRepository.save(ngo);
        }

        if (userRepository.findByEmail("admin@foodbridge.org").isEmpty()) {
            Role adminRole = roleRepository.findByName("ROLE_ADMIN").orElseThrow();
            User superAdmin = User.builder()
                    .userId("ADMIN-DEFAULT")
                    .email("admin@foodbridge.org")
                    .passwordHash(passwordEncoder.encode("admin123"))
                    .phoneNumber("+91 99999 11111")
                    .role(adminRole)
                    .isActive(true)
                    .createdAt(LocalDateTime.now())
                    .build();
            userRepository.save(superAdmin);
            System.out.println("FoodBridge: Default Admin created on startup.");
        }
    }
}
