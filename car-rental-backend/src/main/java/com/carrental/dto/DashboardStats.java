package com.carrental.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStats {
    private long totalVehicles;
    private long totalBookings;
    private long activeRentals;
    private BigDecimal totalRevenue;
    private long totalCustomers;
    private long availableVehicles;
    private Map<String, Long> bookingsByStatus;
    private Map<String, BigDecimal> monthlyRevenue;
}
