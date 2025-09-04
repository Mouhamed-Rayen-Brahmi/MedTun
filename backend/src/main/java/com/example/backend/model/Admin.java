package com.example.backend.model;

import com.example.backend.enums.Role;
import jakarta.persistence.*;

@Entity
@Table(name = "admins")
@PrimaryKeyJoinColumn(name = "user_id")
public class Admin extends User {
    
    @Column(name = "department")
    private String department;
    
    @Column(name = "is_super_admin")
    private boolean isSuperAdmin = false;
    
    // Constructors
    public Admin() {
        super();
        this.setRole(Role.ADMIN);
    }
    
    public Admin(String email, String password) {
        super(email, password, Role.ADMIN);
    }
    
    // Getters and Setters
    public String getDepartment() {
        return department;
    }
    
    public void setDepartment(String department) {
        this.department = department;
    }
    
    public boolean isSuperAdmin() {
        return isSuperAdmin;
    }
    
    public void setSuperAdmin(boolean superAdmin) {
        isSuperAdmin = superAdmin;
    }
}
