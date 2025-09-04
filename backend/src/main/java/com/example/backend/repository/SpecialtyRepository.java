package com.example.backend.repository;

import com.example.backend.model.Specialty;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpecialtyRepository extends JpaRepository<Specialty, Long> {
    
    Specialty findByName(String name);
    
    boolean existsByName(String name);
}
