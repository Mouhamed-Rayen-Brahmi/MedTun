package com.example.backend.service;

import com.example.backend.model.OsmPharmacy;
import com.example.backend.repository.OsmPharmacyRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class OsmPharmacyService {
    
    private static final Logger logger = LoggerFactory.getLogger(OsmPharmacyService.class);
    private static final String OVERPASS_URL = "https://overpass-api.de/api/interpreter";
    
    @Autowired
    private OsmPharmacyRepository osmPharmacyRepository;
    
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public List<OsmPharmacy> getAllPharmacies() {
        return osmPharmacyRepository.findAll();
    }

    public List<OsmPharmacy> searchPharmacies(String query) {
        return osmPharmacyRepository.findByNameContainingIgnoreCaseOrAddressContainingIgnoreCase(query, query);
    }

    public List<OsmPharmacy> getPharmaciesByCity(String city) {
        return osmPharmacyRepository.findByCityIgnoreCase(city);
    }

    public List<String> getAllCities() {
        return osmPharmacyRepository.findDistinctCities();
    }

    @Scheduled(fixedRate = 86400000) // 24 hours
    public void updatePharmaciesFromOSM() {
        LocalDateTime yesterday = LocalDateTime.now().minusHours(24);
        long recentUpdates = osmPharmacyRepository.countUpdatedSince(yesterday);
        
        if (recentUpdates > 0) {
            logger.info("Pharmacies updated recently, skipping OSM fetch");
            return;
        }
        
        fetchPharmaciesFromOverpass();
    }

    public void fetchPharmaciesFromOverpass() {
        try {
            String query = "[out:json][timeout:60];\n" +
                          "(\n" +
                          "  node[\"amenity\"=\"pharmacy\"](36.0,8.0,37.5,11.5);\n" +
                          "  way[\"amenity\"=\"pharmacy\"](36.0,8.0,37.5,11.5);\n" +
                          "  relation[\"amenity\"=\"pharmacy\"](36.0,8.0,37.5,11.5);\n" +
                          ");\n" +
                          "out center meta;";
            
            String response = restTemplate.postForObject(OVERPASS_URL, query, String.class);
            parseAndSavePharmacies(response);
            
        } catch (Exception e) {
            logger.error("Error fetching pharmacies from Overpass API", e);
        }
    }

    private void parseAndSavePharmacies(String jsonResponse) {
        try {
            JsonNode root = objectMapper.readTree(jsonResponse);
            JsonNode elements = root.get("elements");
            
            if (elements != null && elements.isArray()) {
                for (JsonNode element : elements) {
                    savePharmacyFromElement(element);
                }
            }
            
            logger.info("Successfully processed pharmacy data from OSM");
            
        } catch (Exception e) {
            logger.error("Error parsing OSM response", e);
        }
    }

    private void savePharmacyFromElement(JsonNode element) {
        try {
            String osmId = element.get("type").asText() + "/" + element.get("id").asText();
            JsonNode tags = element.get("tags");
            
            if (tags == null) return;
            
            String name = getTagValue(tags, "name");
            if (name == null || name.trim().isEmpty()) {
                name = "Pharmacie";
            }
            
            Double lat = null;
            Double lon = null;
            
            if (element.has("lat") && element.has("lon")) {
                lat = element.get("lat").asDouble();
                lon = element.get("lon").asDouble();
            } else if (element.has("center")) {
                JsonNode center = element.get("center");
                lat = center.get("lat").asDouble();
                lon = center.get("lon").asDouble();
            }
            
            if (lat == null || lon == null) return;
            
            String address = buildAddress(tags);
            String city = getTagValue(tags, "addr:city");
            String phone = getTagValue(tags, "phone");
            String website = getTagValue(tags, "website");
            String openingHours = getTagValue(tags, "opening_hours");
            
            Optional<OsmPharmacy> existingPharmacy = osmPharmacyRepository.findByOsmId(osmId);
            
            if (existingPharmacy.isPresent()) {
                OsmPharmacy pharmacy = existingPharmacy.get();
                pharmacy.setName(name);
                pharmacy.setAddress(address);
                pharmacy.setCity(city);
                pharmacy.setLatitude(lat);
                pharmacy.setLongitude(lon);
                pharmacy.setPhone(phone);
                pharmacy.setWebsite(website);
                pharmacy.setOpeningHours(openingHours);
                pharmacy.setLastUpdated(LocalDateTime.now());
                osmPharmacyRepository.save(pharmacy);
            } else {
                OsmPharmacy pharmacy = new OsmPharmacy(osmId, name, address, city, lat, lon, phone, website, openingHours);
                osmPharmacyRepository.save(pharmacy);
            }
            
        } catch (Exception e) {
            logger.error("Error saving pharmacy element", e);
        }
    }

    private String getTagValue(JsonNode tags, String key) {
        JsonNode value = tags.get(key);
        return value != null ? value.asText() : null;
    }

    private String buildAddress(JsonNode tags) {
        StringBuilder address = new StringBuilder();
        
        String houseNumber = getTagValue(tags, "addr:housenumber");
        String street = getTagValue(tags, "addr:street");
        String city = getTagValue(tags, "addr:city");
        String postcode = getTagValue(tags, "addr:postcode");
        
        if (houseNumber != null) {
            address.append(houseNumber).append(" ");
        }
        if (street != null) {
            address.append(street);
        }
        if (city != null) {
            if (address.length() > 0) address.append(", ");
            address.append(city);
        }
        if (postcode != null) {
            if (address.length() > 0) address.append(" ");
            address.append(postcode);
        }
        
        return address.length() > 0 ? address.toString() : null;
    }
}
