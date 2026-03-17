package com.carrental.repository;

import com.carrental.model.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {

    List<Vehicle> findByVehicleStatus(Vehicle.VehicleStatus status);

    List<Vehicle> findByBrandContainingIgnoreCase(String brand);

    List<Vehicle> findByFuelType(String fuelType);

    List<Vehicle> findByTransmission(String transmission);

    @Query("SELECT v FROM Vehicle v WHERE v.vehicleStatus = 'AVAILABLE' " +
           "AND v.vehicleId NOT IN (" +
           "  SELECT b.vehicle.vehicleId FROM Booking b " +
           "  WHERE b.bookingStatus = 'BOOKED' " +
           "  AND b.pickupDate <= :dropDate AND b.dropDate >= :pickupDate" +
           ")")
    List<Vehicle> findAvailableVehicles(@Param("pickupDate") LocalDate pickupDate,
                                         @Param("dropDate") LocalDate dropDate);

    long countByVehicleStatus(Vehicle.VehicleStatus status);
}
