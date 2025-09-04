package com.example.backend.controller;

import com.example.backend.model.Appointment;
import com.example.backend.model.Doctor;
import com.example.backend.model.Patient;
import com.example.backend.model.User;
import com.example.backend.repository.AppointmentRepository;
import com.example.backend.repository.DoctorRepository;
import com.example.backend.repository.PatientRepository;
import com.example.backend.service.AppointmentService;
import com.example.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/appointments")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class AppointmentController {

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final UserService userService;
    private final AppointmentService appointmentService;

    // Get appointments for current user
    @GetMapping
    public ResponseEntity<List<Appointment>> getUserAppointments() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        
        User user = userService.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Update appointment statuses first
        appointmentService.updateAppointmentStatuses();
        
        List<Appointment> appointments;
        
        if (user instanceof Doctor) {
            appointments = appointmentRepository.findByDoctorOrderByAppointmentDateDesc((Doctor) user);
        } else if (user instanceof Patient) {
            appointments = appointmentRepository.findByPatientOrderByAppointmentDateDesc((Patient) user);
        } else {
            return ResponseEntity.badRequest().build();
        }
        
        return ResponseEntity.ok(appointments);
    }

    // Create new appointment (Patient only)
    @PostMapping
    public ResponseEntity<?> createAppointment(@RequestBody AppointmentRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        
        User user = userService.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
            
        if (!(user instanceof Patient)) {
            return ResponseEntity.badRequest().body("Only patients can create appointments");
        }
        
        // Validate appointment date is not in the past
        if (request.getAppointmentDate().isBefore(LocalDateTime.now())) {
            return ResponseEntity.badRequest().body("Cannot book appointments in the past");
        }
        
        Patient patient = (Patient) user;
        Doctor doctor = doctorRepository.findById(request.getDoctorId())
            .orElseThrow(() -> new RuntimeException("Doctor not found"));
        
        Appointment appointment = new Appointment();
        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setAppointmentDate(request.getAppointmentDate());
        appointment.setReason(request.getReason());
        appointment.setDurationMinutes(request.getDurationMinutes() != null ? request.getDurationMinutes() : 30);
        appointment.setStatus(Appointment.AppointmentStatus.EN_ATTENTE);
        
        Appointment savedAppointment = appointmentRepository.save(appointment);
        return ResponseEntity.ok(savedAppointment);
    }

    // Confirm appointment (Doctor only)
    @PutMapping("/{id}/confirm")
    public ResponseEntity<?> confirmAppointment(@PathVariable Long id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        
        User user = userService.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
            
        if (!(user instanceof Doctor)) {
            return ResponseEntity.badRequest().body("Only doctors can confirm appointments");
        }
        
        Doctor doctor = (Doctor) user;
        Optional<Appointment> appointmentOpt = appointmentRepository.findById(id);
        
        if (appointmentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Appointment appointment = appointmentOpt.get();
        
        if (!appointment.getDoctor().getId().equals(doctor.getId())) {
            return ResponseEntity.badRequest().body("You can only confirm your own appointments");
        }
        
        if (appointment.getStatus() != Appointment.AppointmentStatus.EN_ATTENTE) {
            return ResponseEntity.badRequest().body("Can only confirm pending appointments");
        }
        
        appointment.setStatus(Appointment.AppointmentStatus.CONFIRME);
        Appointment savedAppointment = appointmentRepository.save(appointment);
        
        return ResponseEntity.ok(savedAppointment);
    }

    // Decline appointment (Doctor only)
    @PutMapping("/{id}/decline")
    public ResponseEntity<?> declineAppointment(@PathVariable Long id, @RequestBody Map<String, String> request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        
        User user = userService.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
            
        if (!(user instanceof Doctor)) {
            return ResponseEntity.badRequest().body("Only doctors can decline appointments");
        }
        
        Doctor doctor = (Doctor) user;
        Optional<Appointment> appointmentOpt = appointmentRepository.findById(id);
        
        if (appointmentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Appointment appointment = appointmentOpt.get();
        
        if (!appointment.getDoctor().getId().equals(doctor.getId())) {
            return ResponseEntity.badRequest().body("You can only decline your own appointments");
        }
        
        if (appointment.getStatus() != Appointment.AppointmentStatus.EN_ATTENTE) {
            return ResponseEntity.badRequest().body("Can only decline pending appointments");
        }
        
        String declineReason = request.get("reason");
        if (declineReason == null || declineReason.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Decline reason is required");
        }
        
        appointment.setStatus(Appointment.AppointmentStatus.DECLINE);
        appointment.setDeclineReason(declineReason);
        Appointment savedAppointment = appointmentRepository.save(appointment);
        
        return ResponseEntity.ok(savedAppointment);
    }

    // Cancel appointment (Patient only)
    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancelAppointment(@PathVariable Long id, @RequestBody Map<String, String> request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        
        User user = userService.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
            
        if (!(user instanceof Patient)) {
            return ResponseEntity.badRequest().body("Only patients can cancel appointments");
        }
        
        Patient patient = (Patient) user;
        Optional<Appointment> appointmentOpt = appointmentRepository.findById(id);
        
        if (appointmentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Appointment appointment = appointmentOpt.get();
        
        if (!appointment.getPatient().getId().equals(patient.getId())) {
            return ResponseEntity.badRequest().body("You can only cancel your own appointments");
        }
        
        if (appointment.getStatus() != Appointment.AppointmentStatus.EN_ATTENTE && 
            appointment.getStatus() != Appointment.AppointmentStatus.CONFIRME) {
            return ResponseEntity.badRequest().body("Can only cancel pending or confirmed appointments");
        }
        
        String cancelReason = request.get("reason");
        if (cancelReason == null || cancelReason.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Cancel reason is required");
        }
        
        appointment.setStatus(Appointment.AppointmentStatus.ANNULE);
        appointment.setCancelReason(cancelReason);
        Appointment savedAppointment = appointmentRepository.save(appointment);
        
        return ResponseEntity.ok(savedAppointment);
    }

    // Complete appointment (Doctor only)
    @PutMapping("/{id}/complete")
    public ResponseEntity<?> completeAppointment(@PathVariable Long id, @RequestBody Map<String, String> request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        
        User user = userService.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
            
        if (!(user instanceof Doctor)) {
            return ResponseEntity.badRequest().body("Only doctors can complete appointments");
        }
        
        Doctor doctor = (Doctor) user;
        Optional<Appointment> appointmentOpt = appointmentRepository.findById(id);
        
        if (appointmentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Appointment appointment = appointmentOpt.get();
        
        if (!appointment.getDoctor().getId().equals(doctor.getId())) {
            return ResponseEntity.badRequest().body("You can only complete your own appointments");
        }
        
        if (appointment.getStatus() != Appointment.AppointmentStatus.CONFIRME) {
            return ResponseEntity.badRequest().body("Can only complete confirmed appointments");
        }
        
        appointment.setStatus(Appointment.AppointmentStatus.TERMINE);
        String notes = request.get("notes");
        if (notes != null && !notes.trim().isEmpty()) {
            appointment.setNotes(notes);
        }
        
        Appointment savedAppointment = appointmentRepository.save(appointment);
        return ResponseEntity.ok(savedAppointment);
    }

    // Get appointment details
    @GetMapping("/{id}")
    public ResponseEntity<Appointment> getAppointment(@PathVariable Long id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String email = auth.getName();
        
        User user = userService.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Optional<Appointment> appointmentOpt = appointmentRepository.findById(id);
        
        if (appointmentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Appointment appointment = appointmentOpt.get();
        
        // Check if user has access to this appointment
        boolean hasAccess = false;
        if (user instanceof Doctor && appointment.getDoctor().getId().equals(user.getId())) {
            hasAccess = true;
        } else if (user instanceof Patient && appointment.getPatient().getId().equals(user.getId())) {
            hasAccess = true;
        }
        
        if (!hasAccess) {
            return ResponseEntity.badRequest().build();
        }
        
        return ResponseEntity.ok(appointment);
    }
}

// Request DTOs
class AppointmentRequest {
    private Long doctorId;
    private LocalDateTime appointmentDate;
    private String reason;
    private Integer durationMinutes;
    
    // Getters and setters
    public Long getDoctorId() { return doctorId; }
    public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }
    
    public LocalDateTime getAppointmentDate() { return appointmentDate; }
    public void setAppointmentDate(LocalDateTime appointmentDate) { this.appointmentDate = appointmentDate; }
    
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    
    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
}
