package com.example.backend.service;

import com.example.backend.dto.AuthResponse;
import com.example.backend.dto.LoginRequest;
import com.example.backend.dto.RegisterRequest;
import com.example.backend.enums.Role;
import com.example.backend.model.Doctor;
import com.example.backend.model.Patient;
import com.example.backend.model.Specialty;
import com.example.backend.model.User;
import com.example.backend.repository.DoctorRepository;
import com.example.backend.repository.PatientRepository;
import com.example.backend.repository.SpecialtyRepository;
import com.example.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthenticationService {
    private static final Logger logger = LoggerFactory.getLogger(AuthenticationService.class);

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final SpecialtyRepository specialtyRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        logger.info("Processing registration for email: {}", request.getEmail());
        
        if (userRepository.existsByEmail(request.getEmail())) {
            logger.warn("Registration failed - Email already in use: {}", request.getEmail());
            throw new IllegalArgumentException("Email already in use");
        }
        
        // Default to PATIENT if no role is specified
        Role role = (request.getRole() != null) ? request.getRole() : Role.PATIENT;
        logger.debug("User role determined: {}", role);
        
        User user;
        
        try {
            String encodedPassword = passwordEncoder.encode(request.getPassword());
            logger.debug("Creating user entity based on role: {}", role);
            
            // Create specific user type based on role
            if (role == Role.PATIENT) {
                logger.debug("Creating Patient entity");
                Patient patient = new Patient();
                patient.setEmail(request.getEmail());
                patient.setPassword(encodedPassword);
                patient.setFirstName(request.getFirstName());
                patient.setLastName(request.getLastName());
                patient.setPhoneNumber(request.getPhoneNumber());
                patient.setVille(request.getVille());
                patient.setRole(Role.PATIENT);
                
                // Set Patient specific fields
                patient.setDateOfBirth(request.getDateOfBirth());
                patient.setNationalId(request.getNationalId());
                patient.setAddress(request.getAddress());
                patient.setCity(request.getCity());
                patient.setPostalCode(request.getPostalCode());
                patient.setMedicalHistory(request.getMedicalHistory());
                patient.setBloodType(request.getBloodType());
                
                // Save as Patient directly
                user = patientRepository.save(patient);
            } else if (role == Role.DOCTOR) {
                logger.debug("Creating Doctor entity");
                Doctor doctor = new Doctor();
                doctor.setEmail(request.getEmail());
                doctor.setPassword(encodedPassword);
                doctor.setFirstName(request.getFirstName());
                doctor.setLastName(request.getLastName());
                doctor.setPhoneNumber(request.getPhoneNumber());
                doctor.setVille(request.getVille());
                doctor.setRole(Role.DOCTOR);
                
                // Set Doctor specific fields
                if (request.getSpecialtyId() != null) {
                    Specialty specialty = specialtyRepository.findById(request.getSpecialtyId())
                            .orElseThrow(() -> new IllegalArgumentException("Specialty not found with ID: " + request.getSpecialtyId()));
                    doctor.setSpecialty(specialty);
                }
                doctor.setLicenseNumber(request.getLicenseNumber());
                doctor.setQualifications(request.getQualifications());
                doctor.setBio(request.getBio());
                doctor.setConsultationFee(request.getConsultationFee());
                doctor.setYearsOfExperience(request.getYearsOfExperience());
                doctor.setClinicAddress(request.getClinicAddress());
                doctor.setClinicCity(request.getClinicCity());
                doctor.setClinicPostalCode(request.getClinicPostalCode());
                doctor.setHospital(request.getHospital());
                
                // Save as Doctor directly
                user = doctorRepository.save(doctor);
            } else {
                // Default case - create a regular User
                user = User.builder()
                        .email(request.getEmail())
                        .password(encodedPassword)
                        .firstName(request.getFirstName())
                        .lastName(request.getLastName())
                        .phoneNumber(request.getPhoneNumber())
                        .ville(request.getVille())
                        .role(role)
                        .build();
                user = userRepository.save(user);
            }
        } catch (Exception e) {
            logger.error("Error saving user during registration", e);
            throw e;
        }

        try {
            // Generate JWT token
            String jwtToken = jwtService.generateToken(
                    org.springframework.security.core.userdetails.User.builder()
                            .username(user.getEmail())
                            .password("") // Not used for token generation
                            .authorities("ROLE_" + user.getRole().name())
                            .build()
            );
            
            return AuthResponse.builder()
                    .token(jwtToken)
                    .user(user)
                    .build();
        } catch (Exception e) {
            logger.error("Error generating JWT token", e);
            throw e;
        }
    }

    public AuthResponse login(LoginRequest request) {
        logger.info("Processing login for email: {}", request.getEmail());
        
        try {
            // Authenticate with Spring Security
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getEmail(),
                            request.getPassword()
                    )
            );

            // If authentication successful, find user
            User user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new UsernameNotFoundException("User not found"));
            
            // Generate JWT token
            String jwtToken = jwtService.generateToken(
                    org.springframework.security.core.userdetails.User.builder()
                            .username(user.getEmail())
                            .password("") // Not used for token generation
                            .authorities("ROLE_" + user.getRole().name())
                            .build()
            );
            
            logger.info("Login successful for user ID: {}", user.getId());
            
            return AuthResponse.builder()
                    .token(jwtToken)
                    .user(user)
                    .build();
        } catch (Exception e) {
            logger.error("Login failed for email: {}", request.getEmail(), e);
            throw e;
        }
    }

    @Transactional
    public User updateProfile(String email, RegisterRequest request) {
        logger.info("Updating profile for email: {}", email);
        
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Update base user fields
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setPhoneNumber(request.getPhoneNumber());
        
        // Update role-specific fields
        if (user.getRole() == Role.PATIENT && user instanceof Patient) {
            Patient patient = (Patient) user;
            patient.setDateOfBirth(request.getDateOfBirth());
            patient.setNationalId(request.getNationalId());
            patient.setAddress(request.getAddress());
            patient.setCity(request.getCity());
            patient.setPostalCode(request.getPostalCode());
            patient.setMedicalHistory(request.getMedicalHistory());
            patient.setBloodType(request.getBloodType());
            return patientRepository.save(patient);
        } else if (user.getRole() == Role.DOCTOR && user instanceof Doctor) {
            Doctor doctor = (Doctor) user;
            if (request.getSpecialtyId() != null) {
                Specialty specialty = specialtyRepository.findById(request.getSpecialtyId())
                    .orElseThrow(() -> new IllegalArgumentException("Specialty not found"));
                doctor.setSpecialty(specialty);
            }
            doctor.setLicenseNumber(request.getLicenseNumber());
            doctor.setQualifications(request.getQualifications());
            doctor.setBio(request.getBio());
            doctor.setConsultationFee(request.getConsultationFee());
            doctor.setYearsOfExperience(request.getYearsOfExperience());
            doctor.setClinicAddress(request.getClinicAddress());
            doctor.setClinicCity(request.getClinicCity());
            doctor.setClinicPostalCode(request.getClinicPostalCode());
            return doctorRepository.save(doctor);
        }
        
        return userRepository.save(user);
    }
}
