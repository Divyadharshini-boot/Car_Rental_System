package com.carrental.service;

import com.carrental.dto.ReportDto;
import com.carrental.model.Booking;
import com.carrental.model.Payment;
import com.carrental.model.User;
import com.carrental.model.Vehicle;
import com.carrental.repository.BookingRepository;
import com.carrental.repository.PaymentRepository;
import com.carrental.repository.UserRepository;
import com.carrental.repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    public ReportDto generateReport() {
        List<Booking> allBookings = bookingRepository.findAll();
        List<Vehicle> allVehicles = vehicleRepository.findAll();
        List<Payment> allPayments = paymentRepository.findAll();

        // Basic stats
        long totalBookings = allBookings.size();
        long completedBookings = allBookings.stream().filter(b -> b.getBookingStatus() == Booking.BookingStatus.COMPLETED).count();
        long cancelledBookings = allBookings.stream().filter(b -> b.getBookingStatus() == Booking.BookingStatus.CANCELLED).count();
        long activeBookings = allBookings.stream().filter(b -> b.getBookingStatus() == Booking.BookingStatus.BOOKED).count();
        long totalCustomers = userRepository.countByRole(User.Role.CUSTOMER);
        long totalVehicles = allVehicles.size();
        long availableVehicles = allVehicles.stream().filter(v -> v.getVehicleStatus() == Vehicle.VehicleStatus.AVAILABLE).count();
        long maintenanceVehicles = allVehicles.stream().filter(v -> v.getVehicleStatus() == Vehicle.VehicleStatus.MAINTENANCE).count();

        // Revenue based on completed payments
        BigDecimal totalRevenue = allPayments.stream()
                .filter(p -> p.getPaymentStatus() == Payment.PaymentStatus.COMPLETED)
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Current month revenue
        YearMonth currentMonth = YearMonth.now();
        BigDecimal monthlyRevenue = allPayments.stream()
                .filter(p -> p.getPaymentStatus() == Payment.PaymentStatus.COMPLETED)
                .filter(p -> p.getPaymentDate() != null && YearMonth.from(p.getPaymentDate()).equals(currentMonth))
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Average booking value
        double avgBookingValue = totalBookings > 0
                ? totalRevenue.divide(BigDecimal.valueOf(totalBookings - cancelledBookings > 0 ? totalBookings - cancelledBookings : 1), 2, RoundingMode.HALF_UP).doubleValue()
                : 0;

        // Vehicle utilization rate
        long rentedVehicles = allVehicles.stream().filter(v -> v.getVehicleStatus() == Vehicle.VehicleStatus.RENTED).count();
        double utilizationRate = totalVehicles > 0 ? (double) (rentedVehicles + activeBookings) / totalVehicles * 100 : 0;

        // Monthly revenue for last 6 months
        Map<String, BigDecimal> monthlyRevenueData = new LinkedHashMap<>();
        Map<String, Long> bookingsByMonth = new LinkedHashMap<>();
        DateTimeFormatter monthFormatter = DateTimeFormatter.ofPattern("MMM yyyy");

        for (int i = 5; i >= 0; i--) {
            YearMonth month = YearMonth.now().minusMonths(i);
            String monthKey = month.atDay(1).format(monthFormatter);

            BigDecimal monthRev = allPayments.stream()
                    .filter(p -> p.getPaymentStatus() == Payment.PaymentStatus.COMPLETED)
                    .filter(p -> p.getPaymentDate() != null && YearMonth.from(p.getPaymentDate()).equals(month))
                    .map(Payment::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            monthlyRevenueData.put(monthKey, monthRev);

            long monthBookings = allBookings.stream()
                    .filter(b -> b.getCreatedAt() != null && YearMonth.from(b.getCreatedAt()).equals(month))
                    .count();
            bookingsByMonth.put(monthKey, monthBookings);
        }

        // Popular vehicles (top 5 most booked)
        Map<Long, Long> vehicleBookingCounts = allBookings.stream()
                .collect(Collectors.groupingBy(b -> b.getVehicle().getVehicleId(), Collectors.counting()));

        List<Map<String, Object>> popularVehicles = vehicleBookingCounts.entrySet().stream()
                .sorted(Map.Entry.<Long, Long>comparingByValue().reversed())
                .limit(5)
                .map(entry -> {
                    Vehicle v = allVehicles.stream().filter(veh -> veh.getVehicleId().equals(entry.getKey())).findFirst().orElse(null);
                    Map<String, Object> map = new HashMap<>();
                    if (v != null) {
                        map.put("vehicleId", v.getVehicleId());
                        map.put("name", v.getBrand() + " " + v.getModel());
                        map.put("bookingCount", entry.getValue());
                        map.put("imageUrl", v.getImageUrl());
                    }
                    return map;
                })
                .collect(Collectors.toList());

        // Recent bookings (last 10)
        List<Map<String, Object>> recentBookings = allBookings.stream()
                .sorted(Comparator.comparing(Booking::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(10)
                .map(b -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("bookingId", b.getBookingId());
                    map.put("customerName", b.getCustomer().getName());
                    map.put("vehicle", b.getVehicle().getBrand() + " " + b.getVehicle().getModel());
                    map.put("totalPrice", b.getTotalPrice());
                    map.put("status", b.getBookingStatus().name());
                    map.put("createdAt", b.getCreatedAt() != null ? b.getCreatedAt().toString() : null);
                    return map;
                })
                .collect(Collectors.toList());

        // Bookings by status
        Map<String, Long> bookingsByStatus = new HashMap<>();
        bookingsByStatus.put("BOOKED", activeBookings);
        bookingsByStatus.put("COMPLETED", completedBookings);
        bookingsByStatus.put("CANCELLED", cancelledBookings);

        // Vehicles by brand
        Map<String, Long> vehiclesByBrand = allVehicles.stream()
                .collect(Collectors.groupingBy(Vehicle::getBrand, Collectors.counting()));

        // Payment method stats
        Map<String, Long> paymentMethodStats = allPayments.stream()
                .collect(Collectors.groupingBy(p -> p.getPaymentMethod().name(), Collectors.counting()));

        return ReportDto.builder()
                .totalRevenue(totalRevenue)
                .monthlyRevenue(monthlyRevenue)
                .totalBookings(totalBookings)
                .completedBookings(completedBookings)
                .cancelledBookings(cancelledBookings)
                .activeBookings(activeBookings)
                .totalCustomers(totalCustomers)
                .totalVehicles(totalVehicles)
                .availableVehicles(availableVehicles)
                .maintenanceVehicles(maintenanceVehicles)
                .averageBookingValue(avgBookingValue)
                .vehicleUtilizationRate(Math.round(utilizationRate * 100.0) / 100.0)
                .monthlyRevenueData(monthlyRevenueData)
                .bookingsByMonth(bookingsByMonth)
                .popularVehicles(popularVehicles)
                .recentBookings(recentBookings)
                .bookingsByStatus(bookingsByStatus)
                .vehiclesByBrand(vehiclesByBrand)
                .paymentMethodStats(paymentMethodStats)
                .build();
    }
}
