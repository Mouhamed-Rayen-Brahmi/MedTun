package com.example.backend.repository;

import com.example.backend.model.Appointment;
import com.example.backend.model.Doctor;
import com.example.backend.model.Patient;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    
    Page<Appointment> findByPatient(Patient patient, Pageable pageable);
    
    Page<Appointment> findByDoctor(Doctor doctor, Pageable pageable);
    
    Page<Appointment> findByStatus(Appointment.AppointmentStatus status, Pageable pageable);
    
    List<Appointment> findByDoctorOrderByAppointmentDateDesc(Doctor doctor);
    
    List<Appointment> findByPatientOrderByAppointmentDateDesc(Patient patient);
    
    @Query("SELECT a FROM Appointment a WHERE a.patient = :patient AND a.appointmentDate >= :now")
    Page<Appointment> findUpcomingAppointmentsByPatient(@Param("patient") Patient patient, @Param("now") LocalDateTime now, Pageable pageable);
    
    @Query("SELECT a FROM Appointment a WHERE a.doctor = :doctor AND a.appointmentDate >= :now")
    Page<Appointment> findUpcomingAppointmentsByDoctor(@Param("doctor") Doctor doctor, @Param("now") LocalDateTime now, Pageable pageable);
    
    @Query("SELECT a FROM Appointment a WHERE a.patient = :patient AND a.appointmentDate < :now")
    Page<Appointment> findPastAppointmentsByPatient(@Param("patient") Patient patient, @Param("now") LocalDateTime now, Pageable pageable);
    
    @Query("SELECT a FROM Appointment a WHERE a.doctor = :doctor AND a.appointmentDate < :now")
    Page<Appointment> findPastAppointmentsByDoctor(@Param("doctor") Doctor doctor, @Param("now") LocalDateTime now, Pageable pageable);
    
    @Query("SELECT a FROM Appointment a WHERE a.doctor = :doctor AND a.appointmentDate BETWEEN :start AND :end")
    List<Appointment> findAppointmentsByDoctorAndDateRange(
            @Param("doctor") Doctor doctor, 
            @Param("start") LocalDateTime start, 
            @Param("end") LocalDateTime end);
    
    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.doctor = :doctor AND a.appointmentDate = :date AND a.status <> com.example.backend.model.Appointment$AppointmentStatus.DECLINE")
    long countAppointmentsForDoctorAtDateTime(@Param("doctor") Doctor doctor, @Param("date") LocalDateTime date);
    
    @Query("SELECT a FROM Appointment a WHERE a.appointmentDate < :now AND (a.status = 'CONFIRME' OR a.status = 'EN_ATTENTE')")
    List<Appointment> findPastAppointmentsToUpdate(@Param("now") LocalDateTime now);
}
