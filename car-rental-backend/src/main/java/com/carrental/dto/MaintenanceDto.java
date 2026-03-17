package com.carrental.dto;

import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MaintenanceDto {
    private Long id;
    private Long vehicleId;
    private String vehicleBrand;
    private String vehicleModel;
    private String maintenanceType;
    private String description;
    private String scheduledDate;
    private String completedDate;
    private BigDecimal cost;
    private String status;
    private String createdAt;
}
