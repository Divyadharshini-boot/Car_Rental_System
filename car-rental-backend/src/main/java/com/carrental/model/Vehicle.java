package com.carrental.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "vehicles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long vehicleId;

    @Column(nullable = false)
    private String brand;

    @Column(nullable = false)
    private String model;

    private int year;

    @Column(nullable = false)
    private BigDecimal pricePerDay;

    private String fuelType;

    private String transmission;

    private int seatCapacity;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private VehicleStatus vehicleStatus;

    @Column(length = 500)
    private String imageUrl;

    private String description;

    // Registration & Insurance tracking
    private String registrationNumber;

    private LocalDate insuranceExpiry;

    private LocalDate lastMaintenanceDate;

    private String vehicleCondition; // Excellent, Good, Fair, Needs Service

    private String city;

    private String locationBranch;

    public enum VehicleStatus {
        AVAILABLE, RENTED, MAINTENANCE
    }
}
