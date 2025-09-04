package com.example.backend.repository;

import com.example.backend.model.OsmPharmacy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OsmPharmacyRepository extends JpaRepository<OsmPharmacy, Long> {
    
    Optional<OsmPharmacy> findByOsmId(String osmId);
    
    List<OsmPharmacy> findByNameContainingIgnoreCaseOrAddressContainingIgnoreCase(String name, String address);
    
    List<OsmPharmacy> findByCityIgnoreCase(String city);
    
    @Query("SELECT COUNT(o) FROM OsmPharmacy o WHERE o.lastUpdated > :since")
    long countUpdatedSince(@Param("since") LocalDateTime since);
    
    @Query("SELECT DISTINCT o.city FROM OsmPharmacy o WHERE o.city IS NOT NULL ORDER BY o.city")
    List<String> findDistinctCities();
}
