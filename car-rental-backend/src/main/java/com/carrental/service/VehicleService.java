package com.carrental.service;

import com.carrental.dto.VehicleDto;
import com.carrental.model.Vehicle;
import com.carrental.repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class VehicleService {

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private MaintenanceService maintenanceService;

    public List<VehicleDto> getAllVehicles() {
        return vehicleRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public VehicleDto getVehicleById(Long id) {
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehicle not found with id: " + id));
        return toDto(vehicle);
    }

    public VehicleDto createVehicle(VehicleDto dto) {
        Vehicle vehicle = toEntity(dto);
        vehicle.setVehicleStatus(Vehicle.VehicleStatus.AVAILABLE);
        if (dto.getVehicleCondition() == null) vehicle.setVehicleCondition("Excellent");
        vehicle = vehicleRepository.save(vehicle);
        return toDto(vehicle);
    }

    public VehicleDto updateVehicle(Long id, VehicleDto dto) {
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehicle not found with id: " + id));

        vehicle.setBrand(dto.getBrand());
        vehicle.setModel(dto.getModel());
        vehicle.setYear(dto.getYear());
        vehicle.setPricePerDay(dto.getPricePerDay());
        vehicle.setFuelType(dto.getFuelType());
        vehicle.setTransmission(dto.getTransmission());
        vehicle.setSeatCapacity(dto.getSeatCapacity());
        vehicle.setImageUrl(dto.getImageUrl());
        vehicle.setDescription(dto.getDescription());

        if (dto.getRegistrationNumber() != null) vehicle.setRegistrationNumber(dto.getRegistrationNumber());
        if (dto.getInsuranceExpiry() != null && !dto.getInsuranceExpiry().trim().isEmpty()) {
            vehicle.setInsuranceExpiry(LocalDate.parse(dto.getInsuranceExpiry()));
        } else if (dto.getInsuranceExpiry() != null && dto.getInsuranceExpiry().trim().isEmpty()) {
            vehicle.setInsuranceExpiry(null);
        }
        
        if (dto.getVehicleCondition() != null) vehicle.setVehicleCondition(dto.getVehicleCondition());
        if (dto.getCity() != null) vehicle.setCity(dto.getCity());
        if (dto.getLocationBranch() != null) vehicle.setLocationBranch(dto.getLocationBranch());

        if (dto.getVehicleStatus() != null && !dto.getVehicleStatus().trim().isEmpty()) {
            Vehicle.VehicleStatus oldStatus = vehicle.getVehicleStatus();
            Vehicle.VehicleStatus newStatus = Vehicle.VehicleStatus.valueOf(dto.getVehicleStatus());
            if (oldStatus != newStatus) {
                vehicle.setVehicleStatus(newStatus);
                maintenanceService.handleVehicleStatusChange(id, newStatus);
            }
        }

        vehicle = vehicleRepository.save(vehicle);
        return toDto(vehicle);
    }

    public void deleteVehicle(Long id) {
        if (!vehicleRepository.existsById(id)) {
            throw new RuntimeException("Vehicle not found with id: " + id);
        }
        vehicleRepository.deleteById(id);
    }

    public List<VehicleDto> getAvailableVehicles(LocalDate pickupDate, LocalDate dropDate) {
        return vehicleRepository.findAvailableVehicles(pickupDate, dropDate).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<VehicleDto> searchVehicles(String brand, String fuelType, String transmission) {
        List<Vehicle> vehicles = vehicleRepository.findAll();

        return vehicles.stream()
                .filter(v -> brand == null || v.getBrand().toLowerCase().contains(brand.toLowerCase()))
                .filter(v -> fuelType == null || v.getFuelType().equalsIgnoreCase(fuelType))
                .filter(v -> transmission == null || v.getTransmission().equalsIgnoreCase(transmission))
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    private VehicleDto toDto(Vehicle vehicle) {
        return VehicleDto.builder()
                .vehicleId(vehicle.getVehicleId())
                .brand(vehicle.getBrand())
                .model(vehicle.getModel())
                .year(vehicle.getYear())
                .pricePerDay(vehicle.getPricePerDay())
                .fuelType(vehicle.getFuelType())
                .transmission(vehicle.getTransmission())
                .seatCapacity(vehicle.getSeatCapacity())
                .vehicleStatus(vehicle.getVehicleStatus().name())
                .imageUrl(vehicle.getImageUrl())
                .description(vehicle.getDescription())
                .registrationNumber(vehicle.getRegistrationNumber())
                .insuranceExpiry(vehicle.getInsuranceExpiry() != null ? vehicle.getInsuranceExpiry().toString() : null)
                .lastMaintenanceDate(vehicle.getLastMaintenanceDate() != null ? vehicle.getLastMaintenanceDate().toString() : null)
                .vehicleCondition(vehicle.getVehicleCondition())
                .city(vehicle.getCity())
                .locationBranch(vehicle.getLocationBranch())
                .build();
    }

    private Vehicle toEntity(VehicleDto dto) {
        Vehicle.VehicleBuilder builder = Vehicle.builder()
                .brand(dto.getBrand())
                .model(dto.getModel())
                .year(dto.getYear())
                .pricePerDay(dto.getPricePerDay())
                .fuelType(dto.getFuelType())
                .transmission(dto.getTransmission())
                .seatCapacity(dto.getSeatCapacity())
                .imageUrl(dto.getImageUrl())
                .description(dto.getDescription())
                .registrationNumber(dto.getRegistrationNumber())
                .vehicleCondition(dto.getVehicleCondition())
                .city(dto.getCity())
                .locationBranch(dto.getLocationBranch());

        if (dto.getInsuranceExpiry() != null && !dto.getInsuranceExpiry().trim().isEmpty()) {
            builder.insuranceExpiry(LocalDate.parse(dto.getInsuranceExpiry()));
        }

        return builder.build();
    }
}
