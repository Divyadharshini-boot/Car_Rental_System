package com.carrental.dto;

import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VehicleDto {
    private Long vehicleId;
    private String brand;
    private String model;
    private int year;
    private BigDecimal pricePerDay;
    private String fuelType;
    private String transmission;
    private int seatCapacity;
    private String vehicleStatus;
    private String imageUrl;
    private String description;
    private String registrationNumber;
    private String insuranceExpiry;
    private String lastMaintenanceDate;
    private String vehicleCondition;
    private String city;
    private String locationBranch;
}
