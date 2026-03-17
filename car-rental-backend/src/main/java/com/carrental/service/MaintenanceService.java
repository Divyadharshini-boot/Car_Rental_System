package com.carrental.service;

import com.carrental.dto.MaintenanceDto;
import com.carrental.model.Maintenance;
import com.carrental.model.Notification;
import com.carrental.model.Vehicle;
import com.carrental.repository.MaintenanceRepository;
import com.carrental.repository.NotificationRepository;
import com.carrental.repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.scheduling.annotation.Scheduled;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MaintenanceService {

    @Autowired
    private MaintenanceRepository maintenanceRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    public List<MaintenanceDto> getAllMaintenanceRecords() {
        return maintenanceRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<MaintenanceDto> getMaintenanceByVehicle(Long vehicleId) {
        return maintenanceRepository.findByVehicleVehicleId(vehicleId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public MaintenanceDto scheduleMaintenance(MaintenanceDto dto) {
        Vehicle vehicle = vehicleRepository.findById(dto.getVehicleId())
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));

        Maintenance maintenance = Maintenance.builder()
                .vehicle(vehicle)
                .maintenanceType(Maintenance.MaintenanceType.valueOf(dto.getMaintenanceType()))
                .description(dto.getDescription())
                .scheduledDate(LocalDate.parse(dto.getScheduledDate()))
                .cost(dto.getCost())
                .status(Maintenance.MaintenanceStatus.SCHEDULED)
                .build();

        maintenance = maintenanceRepository.save(maintenance);
        checkAndCreateMaintenanceAlert(maintenance); // Trigger alert check immediately
        return toDto(maintenance);
    }

    private void checkAndCreateMaintenanceAlert(Maintenance m) {
        LocalDate today = LocalDate.now();
        LocalDate alertDate = m.getScheduledDate().minusDays(10);
        if (m.getStatus() == Maintenance.MaintenanceStatus.SCHEDULED 
            && (today.isEqual(alertDate) || today.isAfter(alertDate))) {
            
            if (today.isBefore(m.getScheduledDate())) {
                if (!notificationRepository.existsByTypeAndRelativeId(Notification.NotificationType.MAINTENANCE_REMINDER, m.getId())) {
                    String typeStr = m.getMaintenanceType() != null ? m.getMaintenanceType().name().replace("_", " ") : "Maintenance";
                    Notification notification = Notification.builder()
                        .message("⚠️ Upcoming " + typeStr + ": " + m.getVehicle().getBrand() + " " + m.getVehicle().getModel() + 
                                 " is scheduled on " + m.getScheduledDate().toString() + 
                                 ". Purpose: " + (m.getDescription() != null ? m.getDescription() : "Not specified"))
                        .type(Notification.NotificationType.MAINTENANCE_REMINDER)
                        .relativeId(m.getId())
                        .isRead(false)
                        .build();
                    notificationRepository.save(notification);
                }
            }
        }
    }

    @Scheduled(fixedRate = 30000) // Runs every 30 seconds
    @Transactional
    public void autoUpdateMaintenanceStatus() {
        LocalDate today = LocalDate.now();
        List<Maintenance> records = maintenanceRepository.findAll();
        System.out.println(">>> CHECKING MAINTENANCE ALERTS [" + today + "] - Records: " + records.size());

        for (Maintenance m : records) {
            if (m.getStatus() != Maintenance.MaintenanceStatus.SCHEDULED) continue;

            // 1. ALERT Logic: Send alert 10 days before the scheduled date
            LocalDate alertDate = m.getScheduledDate().minusDays(10);
            boolean withinAlertWindow = !today.isBefore(alertDate) && today.isBefore(m.getScheduledDate());

            if (withinAlertWindow) {
                if (!notificationRepository.existsByTypeAndRelativeId(
                        Notification.NotificationType.MAINTENANCE_REMINDER, m.getId())) {
                    System.out.println(">>> AUTO-CREATING ALERT FOR: " + m.getVehicle().getBrand() + " [" + m.getId() + "]");
                    String typeStr = m.getMaintenanceType() != null ? m.getMaintenanceType().name().replace("_", " ") : "Maintenance";
                    Notification notification = Notification.builder()
                        .message("⚠️ Reminder: " + m.getVehicle().getBrand() + " " + m.getVehicle().getModel()
                                + " is scheduled for " + typeStr + " on " + m.getScheduledDate()
                                + ". Purpose: " + (m.getDescription() != null ? m.getDescription() : "Not specified")
                                + ". Please update status when it begins.")
                        .type(Notification.NotificationType.MAINTENANCE_REMINDER)
                        .relativeId(m.getId())
                        .isRead(false)
                        .build();
                    notificationRepository.save(notification);
                }
            }

            // 2. AUTO-STATUS Logic: If scheduled date has passed, auto-change to Under Maintenance
            // Vehicle stays AVAILABLE until admin manually updates OR the scheduled date passes
            if (!today.isBefore(m.getScheduledDate())) {
                System.out.println("DEBUG: Scheduled date passed for " + m.getVehicle().getBrand() + " — auto-setting to IN_PROGRESS/MAINTENANCE");
                m.setStatus(Maintenance.MaintenanceStatus.IN_PROGRESS);
                maintenanceRepository.save(m);

                Vehicle vehicle = m.getVehicle();
                if (vehicle.getVehicleStatus() != Vehicle.VehicleStatus.MAINTENANCE) {
                    vehicle.setVehicleStatus(Vehicle.VehicleStatus.MAINTENANCE);
                    vehicleRepository.save(vehicle);

                    String typeStr = m.getMaintenanceType() != null ? m.getMaintenanceType().name().replace("_", " ") : "Maintenance";
                    Notification notification = Notification.builder()
                        .message("🔧 System Auto-Update: " + m.getVehicle().getBrand() + " " + m.getVehicle().getModel()
                                + " scheduled " + typeStr + " date (" + m.getScheduledDate() + ") has passed. Status changed to UNDER MAINTENANCE.")
                        .type(Notification.NotificationType.SYSTEM_ALERT)
                        .relativeId(m.getId())
                        .isRead(false)
                        .build();
                    notificationRepository.save(notification);
                }
            }
        }
    }


    @Transactional
    public MaintenanceDto completeMaintenance(Long id) {
        Maintenance maintenance = maintenanceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Maintenance record not found"));

        maintenance.setStatus(Maintenance.MaintenanceStatus.COMPLETED);
        maintenance.setCompletedDate(LocalDate.now());

        // Set vehicle back to AVAILABLE
        Vehicle vehicle = maintenance.getVehicle();
        vehicle.setVehicleStatus(Vehicle.VehicleStatus.AVAILABLE);
        vehicle.setLastMaintenanceDate(LocalDate.now());
        vehicle.setVehicleCondition("Excellent");
        vehicleRepository.save(vehicle);

        maintenance = maintenanceRepository.save(maintenance);
        return toDto(maintenance);
    }

    @Transactional
    public MaintenanceDto cancelMaintenance(Long id) {
        Maintenance maintenance = maintenanceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Maintenance record not found"));

        maintenance.setStatus(Maintenance.MaintenanceStatus.CANCELLED);

        // Set vehicle back to AVAILABLE
        Vehicle vehicle = maintenance.getVehicle();
        vehicle.setVehicleStatus(Vehicle.VehicleStatus.AVAILABLE);
        vehicleRepository.save(vehicle);

        maintenance = maintenanceRepository.save(maintenance);
        return toDto(maintenance);
    }

    @Transactional
    public void deleteMaintenance(Long id) {
        System.out.println(">>> DELETING MAINTENANCE RECORD ID: " + id);
        Maintenance maintenance = maintenanceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Maintenance record not found"));
        // Clean up any notifications associated with this maintenance record
        notificationRepository.deleteAll(notificationRepository.findByRelativeId(id));
        maintenanceRepository.delete(maintenance);
        System.out.println(">>> DELETED SUCCESSFULLY");
    }

    private MaintenanceDto toDto(Maintenance m) {
        return MaintenanceDto.builder()
                .id(m.getId())
                .vehicleId(m.getVehicle().getVehicleId())
                .vehicleBrand(m.getVehicle().getBrand())
                .vehicleModel(m.getVehicle().getModel())
                .maintenanceType(m.getMaintenanceType().name())
                .description(m.getDescription())
                .scheduledDate(m.getScheduledDate() != null ? m.getScheduledDate().toString() : null)
                .completedDate(m.getCompletedDate() != null ? m.getCompletedDate().toString() : null)
                .cost(m.getCost())
                .status(m.getStatus().name())
                .createdAt(m.getCreatedAt() != null ? m.getCreatedAt().toString() : null)
                .build();
    }
}
