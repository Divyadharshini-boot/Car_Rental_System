package com.carrental.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReportDto {
    private BigDecimal totalRevenue;
    private BigDecimal monthlyRevenue;
    private long totalBookings;
    private long completedBookings;
    private long cancelledBookings;
    private long activeBookings;
    private long totalCustomers;
    private long totalVehicles;
    private long availableVehicles;
    private long maintenanceVehicles;
    private double averageBookingValue;
    private double vehicleUtilizationRate;
    private Map<String, BigDecimal> monthlyRevenueData;
    private Map<String, Long> bookingsByMonth;
    private List<Map<String, Object>> popularVehicles;
    private List<Map<String, Object>> recentBookings;
    private Map<String, Long> bookingsByStatus;
    private Map<String, Long> vehiclesByBrand;
    private Map<String, Long> paymentMethodStats;
}
