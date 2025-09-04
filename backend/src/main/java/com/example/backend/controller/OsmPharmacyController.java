package com.example.backend.controller;

import com.example.backend.model.OsmPharmacy;
import com.example.backend.service.OsmPharmacyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/osm-pharmacies")
@CrossOrigin(origins = "http://localhost:3000")
public class OsmPharmacyController {

    @Autowired
    private OsmPharmacyService osmPharmacyService;

    @GetMapping
    public ResponseEntity<List<OsmPharmacy>> getAllPharmacies() {
        List<OsmPharmacy> pharmacies = osmPharmacyService.getAllPharmacies();
        return ResponseEntity.ok(pharmacies);
    }

    @GetMapping("/search")
    public ResponseEntity<List<OsmPharmacy>> searchPharmacies(@RequestParam String query) {
        List<OsmPharmacy> pharmacies = osmPharmacyService.searchPharmacies(query);
        return ResponseEntity.ok(pharmacies);
    }

    @GetMapping("/city/{city}")
    public ResponseEntity<List<OsmPharmacy>> getPharmaciesByCity(@PathVariable String city) {
        List<OsmPharmacy> pharmacies = osmPharmacyService.getPharmaciesByCity(city);
        return ResponseEntity.ok(pharmacies);
    }

    @GetMapping("/cities")
    public ResponseEntity<List<String>> getAllCities() {
        List<String> cities = osmPharmacyService.getAllCities();
        return ResponseEntity.ok(cities);
    }

    @PostMapping("/refresh")
    public ResponseEntity<String> refreshPharmacyData() {
        osmPharmacyService.fetchPharmaciesFromOverpass();
        return ResponseEntity.ok("Pharmacy data refresh initiated");
    }
}
