package com.example.backend.controller;

import com.example.backend.model.Activity;
import com.example.backend.model.User;
import com.example.backend.service.ActivityService;
import com.example.backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/activities")
@CrossOrigin(origins = "http://localhost:3000")
public class ActivityController {

    @Autowired
    private ActivityService activityService;

    @Autowired
    private UserService userService;

    @GetMapping("/recent")
    public ResponseEntity<List<Activity>> getRecentActivities(
            Authentication authentication,
            @RequestParam(defaultValue = "5") int limit) {
        
        try {
            String userEmail = authentication.getName();
            User user = userService.findByEmail(userEmail).orElse(null);
            
            if (user == null) {
                return ResponseEntity.notFound().build();
            }
            
            List<Activity> activities = activityService.getRecentActivities(user, limit);
            return ResponseEntity.ok(activities);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/all")
    public ResponseEntity<List<Activity>> getAllActivities(Authentication authentication) {
        try {
            String userEmail = authentication.getName();
            User user = userService.findByEmail(userEmail).orElse(null);
            
            if (user == null) {
                return ResponseEntity.notFound().build();
            }
            
            List<Activity> activities = activityService.getAllActivities(user);
            return ResponseEntity.ok(activities);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getActivityCount(Authentication authentication) {
        try {
            String userEmail = authentication.getName();
            User user = userService.findByEmail(userEmail).orElse(null);
            
            if (user == null) {
                return ResponseEntity.notFound().build();
            }
            
            long count = activityService.getActivityCount(user);
            return ResponseEntity.ok(count);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}
