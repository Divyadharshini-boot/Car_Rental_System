package com.carrental.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column
    private String phone;

    @Column
    private String dob;

    @Column(columnDefinition = "LONGTEXT")
    private String profilePic;

    @Column(columnDefinition = "LONGTEXT")
    private String dlFront;

    @Column(columnDefinition = "LONGTEXT")
    private String dlBack;

    @Column(columnDefinition = "BOOLEAN DEFAULT FALSE")
    private boolean profileCompleted;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    public enum Role {
        ADMIN, CUSTOMER
    }
}
