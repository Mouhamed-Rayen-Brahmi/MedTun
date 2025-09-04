package com.example.backend.repository;

import com.example.backend.model.Activity;
import com.example.backend.model.User;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ActivityRepository extends JpaRepository<Activity, Long> {
    
    @Query("SELECT a FROM Activity a WHERE a.user = :user ORDER BY a.createdAt DESC")
    List<Activity> findByUserOrderByCreatedAtDesc(@Param("user") User user, Pageable pageable);
    
    @Query("SELECT a FROM Activity a WHERE a.user = :user ORDER BY a.createdAt DESC")
    List<Activity> findByUserOrderByCreatedAtDesc(@Param("user") User user);
    
    @Query("SELECT COUNT(a) FROM Activity a WHERE a.user = :user")
    long countByUser(@Param("user") User user);
}
