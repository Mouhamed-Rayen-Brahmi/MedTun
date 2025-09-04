package com.example.backend.controller;

import com.example.backend.dto.AuthResponse;
import com.example.backend.dto.LoginRequest;
import com.example.backend.dto.RegisterRequest;
import com.example.backend.model.User;
import com.example.backend.repository.UserRepository;
import com.example.backend.service.AuthenticationService;
import com.example.backend.service.ActivityService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth") 
public class AuthController {

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);
    private final AuthenticationService authenticationService;
    private final UserRepository userRepository;
    private final ActivityService activityService;
    
    public AuthController(AuthenticationService authenticationService, UserRepository userRepository, ActivityService activityService) {
        this.authenticationService = authenticationService;
        this.userRepository = userRepository;
        this.activityService = activityService;
        logger.info("AuthController initialized with path /auth");
    }

    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> signup(@RequestBody RegisterRequest request) {
        logger.info("Signup endpoint called with email: {}", request.getEmail());
        AuthResponse response = authenticationService.register(request);
        
        // Log registration activity
        User user = userRepository.findByEmail(request.getEmail()).orElse(null);
        if (user != null) {
            activityService.logActivity(user, ActivityService.ActivityType.REGISTRATION, "Inscription sur MedTun");
        }
        
        return ResponseEntity.ok(response);
    }

    @PostMapping("/signin")
    public ResponseEntity<AuthResponse> signin(@RequestBody LoginRequest request) {
        logger.info("Signin endpoint called with email: {}", request.getEmail());
        AuthResponse response = authenticationService.login(request);
        
        // Log login activity
        User user = userRepository.findByEmail(request.getEmail()).orElse(null);
        if (user != null) {
            activityService.logActivity(user, ActivityService.ActivityType.LOGIN, "Connexion à l'application");
        }
        
        return ResponseEntity.ok(response);  
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            String email = authentication.getName();
            logger.info("Getting current user for email: {}", email);
            
            // Look up the actual User entity from database
            User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
            
            logger.info("Found user with role: {}", user.getRole());
            return ResponseEntity.ok(user);
        }
        return ResponseEntity.status(401).build();
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody RegisterRequest request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            String email = authentication.getName();
            logger.info("Updating profile for email: {}", email);
            
            try {
                User updatedUser = authenticationService.updateProfile(email, request);
                return ResponseEntity.ok(updatedUser);
            } catch (Exception e) {
                logger.error("Error updating profile", e);
                return ResponseEntity.badRequest().body("Error updating profile: " + e.getMessage());
            }
        }
        return ResponseEntity.status(401).build();
    }
}
