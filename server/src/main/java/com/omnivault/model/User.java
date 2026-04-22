package com.omnivault.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    private String plan = "Free";

    private double storageUsed = 0;    // in bytes

    private double storageTotal = 15.0; // GB

    private LocalDateTime createdAt = LocalDateTime.now();

    public User() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getPlan() { return plan; }
    public void setPlan(String plan) { this.plan = plan; }
    public double getStorageUsed() { return storageUsed; }
    public void setStorageUsed(double storageUsed) { this.storageUsed = storageUsed; }
    public double getStorageTotal() { return storageTotal; }
    public void setStorageTotal(double storageTotal) { this.storageTotal = storageTotal; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
