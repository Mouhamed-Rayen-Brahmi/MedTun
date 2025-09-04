package com.example.backend.config;

import com.example.backend.model.Specialty;
import com.example.backend.repository.SpecialtyRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final SpecialtyRepository specialtyRepository;

    @Override
    public void run(String... args) throws Exception {
        initializeSpecialties();
    }

    private void initializeSpecialties() {
        if (specialtyRepository.count() == 0) {
            log.info("Initializing medical specialties...");
            
            String[][] specialtiesData = {
                {"Cardiologie", "Spécialité médicale qui traite les maladies du cœur et des vaisseaux sanguins"},
                {"Dermatologie", "Spécialité médicale qui traite les maladies de la peau, des cheveux et des ongles"},
                {"Neurologie", "Spécialité médicale qui traite les maladies du système nerveux"},
                {"Pédiatrie", "Spécialité médicale qui traite les enfants et les adolescents"},
                {"Gynécologie", "Spécialité médicale qui traite les maladies de l'appareil génital féminin"},
                {"Orthopédie", "Spécialité médicale qui traite les maladies du système musculo-squelettique"},
                {"Ophtalmologie", "Spécialité médicale qui traite les maladies des yeux"},
                {"ORL", "Oto-rhino-laryngologie, spécialité qui traite les maladies de l'oreille, du nez et de la gorge"},
                {"Psychiatrie", "Spécialité médicale qui traite les maladies mentales"},
                {"Médecine générale", "Médecine de premier recours qui traite tous types de problèmes de santé"},
                {"Pneumologie", "Spécialité médicale qui traite les maladies des poumons et du système respiratoire"},
                {"Gastro-entérologie", "Spécialité médicale qui traite les maladies du système digestif"},
                {"Endocrinologie", "Spécialité médicale qui traite les maladies des glandes endocrines"},
                {"Rhumatologie", "Spécialité médicale qui traite les maladies des articulations et des muscles"},
                {"Urologie", "Spécialité médicale qui traite les maladies de l'appareil urinaire"},
                {"Radiologie", "Spécialité médicale qui utilise l'imagerie médicale pour le diagnostic"},
                {"Anesthésiologie", "Spécialité médicale qui gère l'anesthésie et la douleur péri-opératoire"},
                {"Chirurgie générale", "Spécialité chirurgicale qui traite diverses interventions chirurgicales"},
                {"Oncologie", "Spécialité médicale qui traite les cancers"},
                {"Médecine interne", "Spécialité médicale qui traite les maladies internes de l'adulte"}
            };
            
            for (String[] specialtyData : specialtiesData) {
                Specialty specialty = new Specialty();
                specialty.setName(specialtyData[0]);
                specialty.setDescription(specialtyData[1]);
                specialtyRepository.save(specialty);
            }
            
            log.info("Successfully initialized {} medical specialties", specialtiesData.length);
        } else {
            log.info("Medical specialties already exist, skipping initialization");
        }
    }
}
