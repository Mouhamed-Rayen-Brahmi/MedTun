package com.example.backend.controller;

import com.example.backend.enums.Role;
import com.example.backend.model.*;
import com.example.backend.repository.*;
import com.example.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/admin")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AdminController {
    
    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final SpecialtyRepository specialtyRepository;
    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    
    // Check if current user is admin
    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        Optional<User> user = userService.findByEmail(email);
        return user.isPresent() && user.get().getRole() == Role.ADMIN;
    }
    
    // Dashboard Statistics
    @GetMapping("/dashboard/stats")
    public ResponseEntity<?> getDashboardStats() {
        if (!isAdmin()) {
            return ResponseEntity.status(403).body("Access denied. Admin privileges required.");
        }
        
        long totalUsers = userRepository.count();
        long totalPatients = patientRepository.count();
        long totalDoctors = doctorRepository.count();
        long totalAppointments = appointmentRepository.count();
        long totalSpecialties = specialtyRepository.count();
        
        return ResponseEntity.ok(Map.of(
            "totalUsers", totalUsers,
            "totalPatients", totalPatients,
            "totalDoctors", totalDoctors,
            "totalAppointments", totalAppointments,
            "totalSpecialties", totalSpecialties
        ));
    }
    
    // USER MANAGEMENT
    
    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) String role) {
        
        if (!isAdmin()) {
            return ResponseEntity.status(403).body("Access denied. Admin privileges required.");
        }
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
            Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<User> users;
        if (role != null && !role.isEmpty()) {
            users = userRepository.findByRole(Role.valueOf(role.toUpperCase()), pageable);
        } else {
            users = userRepository.findAll(pageable);
        }
        
        return ResponseEntity.ok(users);
    }
    
    @GetMapping("/users/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        if (!isAdmin()) {
            return ResponseEntity.status(403).body("Access denied. Admin privileges required.");
        }
        
        Optional<User> user = userRepository.findById(id);
        if (user.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        return ResponseEntity.ok(user.get());
    }
    
    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        if (!isAdmin()) {
            return ResponseEntity.status(403).body("Access denied. Admin privileges required.");
        }
        
        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        
        userRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
    }
    
    // CREATE USER
    @PostMapping("/users")
    public ResponseEntity<?> createUser(@RequestBody CreateUserRequest request) {
        if (!isAdmin()) {
            return ResponseEntity.status(403).body("Access denied. Admin privileges required.");
        }
        
        // Check if email already exists
        if (userService.findByEmail(request.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body("Email already exists");
        }
        
        User user;
        switch (request.getRole().toUpperCase()) {
            case "PATIENT":
                Patient patient = new Patient();
                patient.setEmail(request.getEmail());
                patient.setPassword(passwordEncoder.encode(request.getPassword()));
                patient.setRole(Role.PATIENT);
                patient.setFirstName(request.getFirstName());
                patient.setLastName(request.getLastName());
                patient.setPhoneNumber(request.getPhoneNumber());
                patient.setVille(request.getVille());
                patient.setCreatedAt(LocalDateTime.now());
                if (request.getDateOfBirth() != null) {
                    patient.setDateOfBirth(request.getDateOfBirth());
                }
                if (request.getNationalId() != null) {
                    patient.setNationalId(request.getNationalId());
                }
                if (request.getAddress() != null) {
                    patient.setAddress(request.getAddress());
                }
                if (request.getBloodType() != null) {
                    patient.setBloodType(request.getBloodType());
                }
                user = patient;
                break;
                
            case "DOCTOR":
                Optional<Specialty> specialty = specialtyRepository.findById(request.getSpecialtyId());
                if (specialty.isEmpty()) {
                    return ResponseEntity.badRequest().body("Invalid specialty ID");
                }
                
                Doctor doctor = new Doctor();
                doctor.setEmail(request.getEmail());
                doctor.setPassword(passwordEncoder.encode(request.getPassword()));
                doctor.setRole(Role.DOCTOR);
                doctor.setFirstName(request.getFirstName());
                doctor.setLastName(request.getLastName());
                doctor.setPhoneNumber(request.getPhoneNumber());
                doctor.setVille(request.getVille());
                doctor.setCreatedAt(LocalDateTime.now());
                doctor.setSpecialty(specialty.get());
                if (request.getLicenseNumber() != null) {
                    doctor.setLicenseNumber(request.getLicenseNumber());
                }
                if (request.getYearsOfExperience() != null) {
                    doctor.setYearsOfExperience(request.getYearsOfExperience());
                }
                if (request.getConsultationFee() != null) {
                    doctor.setConsultationFee(request.getConsultationFee());
                }
                if (request.getClinicAddress() != null) {
                    doctor.setClinicAddress(request.getClinicAddress());
                }
                if (request.getClinicCity() != null) {
                    doctor.setClinicCity(request.getClinicCity());
                }
                doctor.setAvailableForAppointments(true);
                user = doctor;
                break;
                
            case "ADMIN":
                User admin = new User();
                admin.setEmail(request.getEmail());
                admin.setPassword(passwordEncoder.encode(request.getPassword()));
                admin.setRole(Role.ADMIN);
                admin.setFirstName(request.getFirstName());
                admin.setLastName(request.getLastName());
                admin.setPhoneNumber(request.getPhoneNumber());
                admin.setVille(request.getVille());
                admin.setCreatedAt(LocalDateTime.now());
                user = admin;
                break;
                
            default:
                return ResponseEntity.badRequest().body("Invalid role");
        }
        
        User savedUser = userRepository.save(user);
        return ResponseEntity.ok(savedUser);
    }
    
    // APPOINTMENT MANAGEMENT
    
    @GetMapping("/appointments")
    public ResponseEntity<?> getAllAppointments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) String status) {
        
        if (!isAdmin()) {
            return ResponseEntity.status(403).body("Access denied. Admin privileges required.");
        }
        
        Sort sort = sortDir.equalsIgnoreCase("desc") ? 
            Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<Appointment> appointments;
        if (status != null && !status.isEmpty()) {
            appointments = appointmentRepository.findByStatus(
                Appointment.AppointmentStatus.valueOf(status.toUpperCase()), pageable);
        } else {
            appointments = appointmentRepository.findAll(pageable);
        }
        
        return ResponseEntity.ok(appointments);
    }
    
    @DeleteMapping("/appointments/{id}")
    public ResponseEntity<?> deleteAppointment(@PathVariable Long id) {
        if (!isAdmin()) {
            return ResponseEntity.status(403).body("Access denied. Admin privileges required.");
        }
        
        if (!appointmentRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        
        appointmentRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Appointment deleted successfully"));
    }
    
    // SPECIALTY MANAGEMENT
    
    @GetMapping("/specialties")
    public ResponseEntity<?> getAllSpecialties() {
        if (!isAdmin()) {
            return ResponseEntity.status(403).body("Access denied. Admin privileges required.");
        }
        
        List<Specialty> specialties = specialtyRepository.findAll();
        return ResponseEntity.ok(specialties);
    }
    
    @PostMapping("/specialties")
    public ResponseEntity<?> createSpecialty(@RequestBody CreateSpecialtyRequest request) {
        if (!isAdmin()) {
            return ResponseEntity.status(403).body("Access denied. Admin privileges required.");
        }
        
        Specialty specialty = new Specialty(request.getName(), request.getDescription());
        Specialty savedSpecialty = specialtyRepository.save(specialty);
        return ResponseEntity.ok(savedSpecialty);
    }
    
    @DeleteMapping("/specialties/{id}")
    public ResponseEntity<?> deleteSpecialty(@PathVariable Long id) {
        if (!isAdmin()) {
            return ResponseEntity.status(403).body("Access denied. Admin privileges required.");
        }
        
        if (!specialtyRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        
        specialtyRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Specialty deleted successfully"));
    }
}

// Request DTOs
class CreateUserRequest {
    private String email;
    private String password;
    private String role;
    private String firstName;
    private String lastName;
    private String phoneNumber;
    private String ville;
    
    // Patient specific fields
    private LocalDate dateOfBirth;
    private String nationalId;
    private String address;
    private String bloodType;
    
    // Doctor specific fields
    private Long specialtyId;
    private String licenseNumber;
    private Integer yearsOfExperience;
    private Double consultationFee;
    private String clinicAddress;
    private String clinicCity;
    
    // Getters and setters
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    
    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
    
    public String getVille() { return ville; }
    public void setVille(String ville) { this.ville = ville; }
    
    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }
    
    public String getNationalId() { return nationalId; }
    public void setNationalId(String nationalId) { this.nationalId = nationalId; }
    
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    
    public String getBloodType() { return bloodType; }
    public void setBloodType(String bloodType) { this.bloodType = bloodType; }
    
    public Long getSpecialtyId() { return specialtyId; }
    public void setSpecialtyId(Long specialtyId) { this.specialtyId = specialtyId; }
    
    public String getLicenseNumber() { return licenseNumber; }
    public void setLicenseNumber(String licenseNumber) { this.licenseNumber = licenseNumber; }
    
    public Integer getYearsOfExperience() { return yearsOfExperience; }
    public void setYearsOfExperience(Integer yearsOfExperience) { this.yearsOfExperience = yearsOfExperience; }
    
    public Double getConsultationFee() { return consultationFee; }
    public void setConsultationFee(Double consultationFee) { this.consultationFee = consultationFee; }
    
    public String getClinicAddress() { return clinicAddress; }
    public void setClinicAddress(String clinicAddress) { this.clinicAddress = clinicAddress; }
    
    public String getClinicCity() { return clinicCity; }
    public void setClinicCity(String clinicCity) { this.clinicCity = clinicCity; }
}

class CreateSpecialtyRequest {
    private String name;
    private String description;
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
