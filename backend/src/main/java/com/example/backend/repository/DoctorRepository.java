package com.example.backend.repository;

import com.example.backend.model.Doctor;
import com.example.backend.model.Specialty;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    
    boolean existsByLicenseNumber(String licenseNumber);
    
    List<Doctor> findBySpecialtyId(Long specialtyId);
    
    Page<Doctor> findBySpecialty(Specialty specialty, Pageable pageable);
    
    Page<Doctor> findByClinicCityIgnoreCase(String city, Pageable pageable);
    
    Page<Doctor> findBySpecialtyAndClinicCityIgnoreCase(Specialty specialty, String city, Pageable pageable);
    
    @Query("SELECT d FROM Doctor d WHERE d.specialty = :specialty AND d.clinicCity LIKE %:city% AND d.availableForAppointments = true")
    Page<Doctor> findAvailableDoctorsBySpecialtyAndCity(@Param("specialty") Specialty specialty, @Param("city") String city, Pageable pageable);
    
    @Query("SELECT d FROM Doctor d WHERE d.firstName LIKE %:name% OR d.lastName LIKE %:name%")
    List<Doctor> searchByName(@Param("name") String name);
}
