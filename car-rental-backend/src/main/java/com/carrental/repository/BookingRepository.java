package com.carrental.repository;

import com.carrental.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByCustomerId(Long customerId);

    List<Booking> findByVehicleVehicleId(Long vehicleId);

    List<Booking> findByBookingStatus(Booking.BookingStatus status);

    @Query("SELECT CASE WHEN COUNT(b) > 0 THEN true ELSE false END FROM Booking b " +
           "WHERE b.vehicle.vehicleId = :vehicleId " +
           "AND b.bookingStatus = 'BOOKED' " +
           "AND b.pickupDate <= :dropDate AND b.dropDate >= :pickupDate")
    boolean isVehicleBooked(@Param("vehicleId") Long vehicleId,
                            @Param("pickupDate") LocalDate pickupDate,
                            @Param("dropDate") LocalDate dropDate);

    long countByBookingStatus(Booking.BookingStatus status);

    @Query("SELECT COALESCE(SUM(b.totalPrice), 0) FROM Booking b WHERE b.bookingStatus != 'CANCELLED'")
    java.math.BigDecimal getTotalRevenue();
}
