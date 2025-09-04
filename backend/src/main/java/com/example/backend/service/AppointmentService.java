package com.example.backend.service;

import com.example.backend.model.Appointment;
import com.example.backend.repository.AppointmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;

    /**
     * Automatically update appointment statuses
     * Runs every hour to check for past appointments that should be marked as TERMINE
     */
    @Scheduled(fixedRate = 3600000) // Run every hour (3600000 ms)
    public void updateAppointmentStatuses() {
        LocalDateTime now = LocalDateTime.now();
        
        // Find all appointments that are in the past but not yet marked as TERMINE
        List<Appointment> pastAppointments = appointmentRepository.findPastAppointmentsToUpdate(now);
        
        for (Appointment appointment : pastAppointments) {
            if (appointment.getStatus() == Appointment.AppointmentStatus.CONFIRME ||
                appointment.getStatus() == Appointment.AppointmentStatus.EN_ATTENTE) {
                appointment.setStatus(Appointment.AppointmentStatus.TERMINE);
                appointmentRepository.save(appointment);
            }
        }
        
        if (!pastAppointments.isEmpty()) {
            System.out.println("Updated " + pastAppointments.size() + " past appointments to TERMINE status");
        }
    }
}
