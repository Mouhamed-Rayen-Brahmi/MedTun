package com.example.backend.controller;

import com.example.backend.util.TunisianVilles;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/villes")
@CrossOrigin(origins = "http://localhost:3000")
public class VilleController {

    @GetMapping
    public ResponseEntity<List<String>> getAllVilles() {
        List<String> villes = TunisianVilles.getAllVilles();
        return ResponseEntity.ok(villes);
    }
}
