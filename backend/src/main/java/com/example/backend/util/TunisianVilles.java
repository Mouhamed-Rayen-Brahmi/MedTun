package com.example.backend.util;

import java.util.Arrays;
import java.util.List;

public class TunisianVilles {
    
    public static final List<String> VILLES = Arrays.asList(
        "Tunis",
        "Ariana", 
        "Ben Arous",
        "Manouba",
        "Nabeul",
        "Zaghouan",
        "Bizerte",
        "Béja",
        "Jendouba",
        "Le Kef",
        "Siliana",
        "Sousse",
        "Monastir",
        "Mahdia",
        "Sfax",
        "Kairouan",
        "Kasserine",
        "Sidi Bouzid",
        "Gabès",
        "Medenine",
        "Tataouine",
        "Gafsa",
        "Tozeur",
        "Kebili"
    );
    
    public static List<String> getAllVilles() {
        return VILLES;
    }
    
    public static boolean isValidVille(String ville) {
        return VILLES.contains(ville);
    }
}
