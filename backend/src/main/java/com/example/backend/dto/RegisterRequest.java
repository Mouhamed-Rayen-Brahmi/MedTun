package com.example.backend.dto;

import com.example.backend.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RegisterRequest {
    // Base User fields
    private String email;
    private String password;
    private String firstName;
    private String lastName;
    private String phoneNumber;
    private String ville;
    private Role role;
    
    // Patient specific fields
    private LocalDate dateOfBirth;
    private String nationalId;
    private String address;
    private String city;
    private String postalCode;
    private String medicalHistory;
    private String bloodType;
    
    // Doctor specific fields
    private Long specialtyId;
    private String licenseNumber;
    private String qualifications;
    private String bio;
    private Double consultationFee;
    private Integer yearsOfExperience;
    private String clinicAddress;
    private String clinicCity;
    private String clinicPostalCode;
    private String hospital;
}
