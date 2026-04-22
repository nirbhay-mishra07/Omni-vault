package com.omnivault.service;

import com.omnivault.dto.AuthResponse;
import com.omnivault.dto.LoginRequest;
import com.omnivault.dto.SignupRequest;
import com.omnivault.model.User;
import com.omnivault.repository.UserRepository;
import com.omnivault.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class AuthService {

    private final UserRepository userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepo, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    /** Register a new user. */
    public AuthResponse signup(SignupRequest req) {
        if (userRepo.existsByEmail(req.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        User user = new User();
        user.setName(req.getName());
        user.setEmail(req.getEmail());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setPlan("Free");
        user.setStorageUsed(0);
        user.setStorageTotal(15.0);

        user = userRepo.save(user);
        String token = jwtUtil.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(toUserMap(user), token);
    }

    /** Authenticate existing user. */
    public AuthResponse login(LoginRequest req) {
        User user = userRepo.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(toUserMap(user), token);
    }

    /** Convert User entity to the map shape expected by frontend. */
    private Map<String, Object> toUserMap(User u) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", u.getId());
        map.put("name", u.getName());
        map.put("email", u.getEmail());
        map.put("avatar", null);
        map.put("plan", u.getPlan());
        map.put("storageUsed", u.getStorageUsed());
        map.put("storageTotal", u.getStorageTotal());
        return map;
    }
}
