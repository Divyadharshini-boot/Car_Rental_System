package com.carrental.service;

import com.carrental.dto.DashboardStats;
import com.carrental.model.Booking;
import com.carrental.model.User;
import com.carrental.model.Vehicle;
import com.carrental.repository.BookingRepository;
import com.carrental.repository.UserRepository;
import com.carrental.repository.PaymentRepository;
import com.carrental.repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@Service
public class DashboardService {

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    public DashboardStats getStats() {
        long totalVehicles = vehicleRepository.count();
        long totalBookings = bookingRepository.count();
        long activeRentals = bookingRepository.countByBookingStatus(Booking.BookingStatus.BOOKED);
        BigDecimal totalRevenue = paymentRepository.getTotalRevenue();
        long totalCustomers = userRepository.countByRole(User.Role.CUSTOMER);
        long availableVehicles = vehicleRepository.countByVehicleStatus(Vehicle.VehicleStatus.AVAILABLE);

        Map<String, Long> bookingsByStatus = new HashMap<>();
        bookingsByStatus.put("BOOKED", bookingRepository.countByBookingStatus(Booking.BookingStatus.BOOKED));
        bookingsByStatus.put("COMPLETED", bookingRepository.countByBookingStatus(Booking.BookingStatus.COMPLETED));
        bookingsByStatus.put("CANCELLED", bookingRepository.countByBookingStatus(Booking.BookingStatus.CANCELLED));

        return DashboardStats.builder()
                .totalVehicles(totalVehicles)
                .totalBookings(totalBookings)
                .activeRentals(activeRentals)
                .totalRevenue(totalRevenue)
                .totalCustomers(totalCustomers)
                .availableVehicles(availableVehicles)
                .bookingsByStatus(bookingsByStatus)
                .build();
    }
}
