package com.carrental.repository;

import com.carrental.model.Maintenance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MaintenanceRepository extends JpaRepository<Maintenance, Long> {
    List<Maintenance> findByVehicleVehicleId(Long vehicleId);
    List<Maintenance> findByStatus(Maintenance.MaintenanceStatus status);
    long countByStatus(Maintenance.MaintenanceStatus status);
}
