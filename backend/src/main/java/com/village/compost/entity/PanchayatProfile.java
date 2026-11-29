package com.village.compost.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "panchayat_profiles", indexes = {
    @Index(name = "idx_panchayat_user", columnList = "user_id", unique = true),
    @Index(name = "idx_panchayat_village", columnList = "assigned_village")
})
public class PanchayatProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "assigned_village", nullable = false, length = 100)
    private String assignedVillage;

    @Column(name = "office_name", nullable = false, length = 150)
    private String officeName;

    @Column(name = "designation", length = 100)
    private String designation;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public PanchayatProfile() {
    }

    public PanchayatProfile(User user, String assignedVillage, String officeName, String designation) {
        this.user = user;
        this.assignedVillage = assignedVillage;
        this.officeName = officeName;
        this.designation = designation;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getAssignedVillage() {
        return assignedVillage;
    }

    public void setAssignedVillage(String assignedVillage) {
        this.assignedVillage = assignedVillage;
    }

    public String getOfficeName() {
        return officeName;
    }

    public void setOfficeName(String officeName) {
        this.officeName = officeName;
    }

    public String getDesignation() {
        return designation;
    }

    public void setDesignation(String designation) {
        this.designation = designation;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
