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



        return new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getPasswordHash(),
                Collections.singletonList(new SimpleGrantedAuthority(user.getRole().getName()))
        );
    }
}
