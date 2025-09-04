package com.example.backend.service;

import com.example.backend.model.Activity;
import com.example.backend.model.User;
import com.example.backend.repository.ActivityRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ActivityService {

    @Autowired
    private ActivityRepository activityRepository;

    public void logActivity(User user, String type, String description) {
        Activity activity = new Activity(user, type, description);
        activityRepository.save(activity);
    }

    public void logActivity(User user, String type, String description, String activityData) {
        Activity activity = new Activity(user, type, description, activityData);
        activityRepository.save(activity);
    }

    public List<Activity> getRecentActivities(User user, int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        return activityRepository.findByUserOrderByCreatedAtDesc(user, pageable);
    }

    public List<Activity> getAllActivities(User user) {
        return activityRepository.findByUserOrderByCreatedAtDesc(user);
    }

    public long getActivityCount(User user) {
        return activityRepository.countByUser(user);
    }

    // Activity types constants
    public static class ActivityType {
        public static final String LOGIN = "LOGIN";
        public static final String LOGOUT = "LOGOUT";
        public static final String PROFILE_UPDATE = "PROFILE_UPDATE";
        public static final String APPOINTMENT_CREATED = "APPOINTMENT_CREATED";
        public static final String APPOINTMENT_CONFIRMED = "APPOINTMENT_CONFIRMED";
        public static final String APPOINTMENT_CANCELLED = "APPOINTMENT_CANCELLED";
        public static final String APPOINTMENT_COMPLETED = "APPOINTMENT_COMPLETED";
        public static final String PASSWORD_CHANGED = "PASSWORD_CHANGED";
        public static final String REGISTRATION = "REGISTRATION";
        public static final String PHARMACY_VIEWED = "PHARMACY_VIEWED";
        public static final String DOCTOR_FAVORITED = "DOCTOR_FAVORITED";
        public static final String DOCTOR_UNFAVORITED = "DOCTOR_UNFAVORITED";
    }
}
