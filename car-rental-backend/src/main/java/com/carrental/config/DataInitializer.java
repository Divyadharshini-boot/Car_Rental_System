package com.carrental.config;

import com.carrental.model.PromoCode;
import com.carrental.model.User;
import com.carrental.model.Vehicle;
import com.carrental.repository.PromoCodeRepository;
import com.carrental.repository.UserRepository;
import com.carrental.repository.VehicleRepository;
import com.carrental.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import com.carrental.model.Notification; // Added import for Notification

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private PromoCodeRepository promoCodeRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Override
    public void run(String... args) {
        // Clear old blunt notifications so the new detailed ones can generate
        notificationRepository.deleteAll();

        // Create or update admin user
        User admin = userRepository.findByEmail("admin@indusgo.com").orElse(
                User.builder()
                        .name("Admin")
                        .email("admin@indusgo.com")
                        .phone("9876543210")
                        .role(User.Role.ADMIN)
                        .build());
        admin.setPassword(new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder().encode("admin123"));
        userRepository.save(admin);
        System.out.println("Admin user updated with email: admin@indusgo.com (Password: admin123)");

        // Create demo customer if not exists
        if (!userRepository.existsByEmail("demo@example.com")) {
            User customer = User.builder()
                    .name("Demo Customer")
                    .email("demo@example.com")
                    .phone("9876543211")
                    .password(new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder().encode("demo123"))
                    .role(User.Role.CUSTOMER)
                    .build();
            userRepository.save(customer);
            System.out.println("Demo customer created with email: demo@example.com (Password: demo123)");
        }

        // Create sample vehicles if none exist
        if (vehicleRepository.count() == 0) {
            List<Vehicle> vehicles = List.of(
                    Vehicle.builder()
                            .brand("Maruti Suzuki").model("Swift").year(2024)
                            .pricePerDay(new BigDecimal("3500.00"))
                            .fuelType("Petrol").transmission("Manual").seatCapacity(5)
                            .vehicleStatus(Vehicle.VehicleStatus.AVAILABLE)
                            .imageUrl("https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600")
                            .description("Popular hatchback with great mileage. Perfect for city driving.")
                            .registrationNumber("TN-01-AB-1234").insuranceExpiry(LocalDate.of(2027, 3, 15))
                            .vehicleCondition("Excellent").lastMaintenanceDate(LocalDate.of(2026, 2, 10))
                            .city("Chennai").locationBranch("Chennai International Airport")
                            .build(),
                    Vehicle.builder()
                            .brand("Maruti Suzuki").model("Brezza").year(2024)
                            .pricePerDay(new BigDecimal("4200.00"))
                            .fuelType("Petrol").transmission("Automatic").seatCapacity(5)
                            .vehicleStatus(Vehicle.VehicleStatus.AVAILABLE)
                            .imageUrl("https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=600")
                            .description("Compact SUV with premium features and comfortable ride.")
                            .registrationNumber("TN-01-CD-5678").insuranceExpiry(LocalDate.of(2027, 6, 20))
                            .vehicleCondition("Excellent").lastMaintenanceDate(LocalDate.of(2026, 1, 15))
                            .city("Chennai").locationBranch("T. Nagar, Chennai")
                            .build(),
                    Vehicle.builder()
                            .brand("Hyundai").model("Creta").year(2024)
                            .pricePerDay(new BigDecimal("4500.00"))
                            .fuelType("Diesel").transmission("Automatic").seatCapacity(5)
                            .vehicleStatus(Vehicle.VehicleStatus.AVAILABLE)
                            .imageUrl("https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600")
                            .description("Premium SUV with advanced safety features and spacious interior.")
                            .registrationNumber("TN-02-EF-9012").insuranceExpiry(LocalDate.of(2027, 9, 1))
                            .vehicleCondition("Good").lastMaintenanceDate(LocalDate.of(2026, 3, 1))
                            .city("Chennai").locationBranch("Chennai International Airport")
                            .build(),
                    Vehicle.builder()
                            .brand("Maruti Suzuki").model("Celerio").year(2023)
                            .pricePerDay(new BigDecimal("3000.00"))
                            .fuelType("Petrol").transmission("Automatic").seatCapacity(5)
                            .vehicleStatus(Vehicle.VehicleStatus.AVAILABLE)
                            .imageUrl("https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=600")
                            .description("Budget-friendly automatic car with excellent fuel economy.")
                            .registrationNumber("TN-05-KL-2345").insuranceExpiry(LocalDate.of(2026, 11, 15))
                            .vehicleCondition("Good").lastMaintenanceDate(LocalDate.of(2026, 1, 5))
                            .city("Coimbatore").locationBranch("Coimbatore International Airport")
                            .build(),
                    Vehicle.builder()
                            .brand("Hyundai").model("i20").year(2024)
                            .pricePerDay(new BigDecimal("3800.00"))
                            .fuelType("Petrol").transmission("Manual").seatCapacity(5)
                            .vehicleStatus(Vehicle.VehicleStatus.AVAILABLE)
                            .imageUrl("https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=600")
                            .description("Sporty premium hatchback with turbo engine and sunroof.")
                            .registrationNumber("TN-38-MN-6789").insuranceExpiry(LocalDate.of(2027, 8, 20))
                            .vehicleCondition("Excellent").lastMaintenanceDate(LocalDate.of(2026, 3, 10))
                            .city("Coimbatore").locationBranch("Gandhipuram, Coimbatore")
                            .build(),
                    Vehicle.builder()
                            .brand("Maruti Suzuki").model("Wagon R").year(2023)
                            .pricePerDay(new BigDecimal("3100.00"))
                            .fuelType("CNG").transmission("Manual").seatCapacity(5)
                            .vehicleStatus(Vehicle.VehicleStatus.MAINTENANCE)
                            .imageUrl("https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=600")
                            .description("Spacious hatch with dual fuel option for extra savings.")
                            .registrationNumber("TN-04-ST-8901").insuranceExpiry(LocalDate.of(2026, 4, 1))
                            .vehicleCondition("Needs Service").lastMaintenanceDate(LocalDate.of(2025, 9, 20))
                            .city("Chennai").locationBranch("T. Nagar, Chennai")
                            .build(),
                    Vehicle.builder()
                            .brand("Hyundai").model("Venue").year(2024)
                            .pricePerDay(new BigDecimal("4000.00"))
                            .fuelType("Petrol").transmission("Automatic").seatCapacity(5)
                            .vehicleStatus(Vehicle.VehicleStatus.AVAILABLE)
                            .imageUrl("https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=600")
                            .description("Connected SUV with BlueLink technology and 8-inch touchscreen.")
                            .registrationNumber("TN-38-QR-4567").insuranceExpiry(LocalDate.of(2028, 1, 15))
                            .vehicleCondition("Excellent").lastMaintenanceDate(LocalDate.of(2026, 3, 5))
                            .city("Coimbatore").locationBranch("Gandhipuram, Coimbatore")
                            .build(),
                    Vehicle.builder()
                            .brand("Maruti Suzuki").model("Baleno").year(2024)
                            .pricePerDay(new BigDecimal("3700.00"))
                            .fuelType("Petrol").transmission("Automatic").seatCapacity(5)
                            .vehicleStatus(Vehicle.VehicleStatus.AVAILABLE)
                            .imageUrl("https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=600")
                            .description("Premium hatchback with heads-up display and cruise control.")
                            .registrationNumber("TN-01-UV-3456").insuranceExpiry(LocalDate.of(2027, 5, 10))
                            .vehicleCondition("Good").lastMaintenanceDate(LocalDate.of(2026, 2, 20))
                            .city("Chennai").locationBranch("Chennai International Airport")
                            .build());
            vehicleRepository.saveAll(vehicles);
            System.out.println("Sample vehicles created: " + vehicles.size() + " vehicles");
        }

        // Create sample promo codes if none exist
        if (promoCodeRepository.count() == 0) {
            List<PromoCode> promoCodes = List.of(
                    PromoCode.builder()
                            .code("WELCOME20")
                            .description("20% off on your first booking")
                            .discountType(PromoCode.DiscountType.PERCENTAGE)
                            .discountValue(new BigDecimal("20"))
                            .minBookingAmount(new BigDecimal("100"))
                            .maxDiscount(new BigDecimal("50"))
                            .validFrom(LocalDate.now().minusDays(30))
                            .validTo(LocalDate.now().plusMonths(6))
                            .active(true)
                            .usageLimit(100)
                            .usedCount(0)
                            .build(),
                    PromoCode.builder()
                            .code("FLAT50")
                            .description("Flat ₹50 off on bookings above ₹200")
                            .discountType(PromoCode.DiscountType.FLAT)
                            .discountValue(new BigDecimal("50"))
                            .minBookingAmount(new BigDecimal("200"))
                            .maxDiscount(null)
                            .validFrom(LocalDate.now().minusDays(7))
                            .validTo(LocalDate.now().plusMonths(3))
                            .active(true)
                            .usageLimit(50)
                            .usedCount(0)
                            .build(),
                    PromoCode.builder()
                            .code("SUMMER15")
                            .description("15% summer seasonal discount")
                            .discountType(PromoCode.DiscountType.PERCENTAGE)
                            .discountValue(new BigDecimal("15"))
                            .minBookingAmount(new BigDecimal("150"))
                            .maxDiscount(new BigDecimal("75"))
                            .validFrom(LocalDate.of(2026, 3, 1))
                            .validTo(LocalDate.of(2026, 6, 30))
                            .active(true)
                            .usageLimit(200)
                            .usedCount(0)
                            .build(),
                    PromoCode.builder()
                            .code("LONGTRIP30")
                            .description("30% off on weekly or monthly bookings")
                            .discountType(PromoCode.DiscountType.PERCENTAGE)
                            .discountValue(new BigDecimal("30"))
                            .minBookingAmount(new BigDecimal("500"))
                            .maxDiscount(new BigDecimal("200"))
                            .validFrom(LocalDate.now().minusDays(15))
                            .validTo(LocalDate.now().plusMonths(12))
                            .active(true)
                            .usageLimit(30)
                            .usedCount(0)
                            .build());
            promoCodeRepository.saveAll(promoCodes);
            System.out.println("Sample promo codes created: " + promoCodes.size() + " codes");
        }
        
        // MANUALLY CREATE A TEST NOTIFICATION TO ENSURE BANNER WORKS
        if (notificationRepository.count() == 0) {
            notificationRepository.save(Notification.builder()
                .message("🔧 TEST ALERT: Hyundai i20 requires Oil Change check soon.")
                .type(Notification.NotificationType.MAINTENANCE_REMINDER)
                .relativeId(0L)
                .isRead(false)
                .build());
        }

        if (!promoCodeRepository.existsByCode("WEEKLY10")) {
            promoCodeRepository.save(PromoCode.builder()
                    .code("WEEKLY10").description("10% off for weekly rentals (7+ days)")
                    .discountType(PromoCode.DiscountType.PERCENTAGE).discountValue(new BigDecimal("10"))
                    .minBookingAmount(new BigDecimal("0"))
                    .validFrom(LocalDate.now().minusDays(1)).validTo(LocalDate.now().plusYears(1))
                    .active(true).usageLimit(1000).usedCount(0).build());
        }
        if (!promoCodeRepository.existsByCode("MONTHLY25")) {
            promoCodeRepository.save(PromoCode.builder()
                    .code("MONTHLY25").description("25% off for monthly rentals (30+ days)")
                    .discountType(PromoCode.DiscountType.PERCENTAGE).discountValue(new BigDecimal("25"))
                    .minBookingAmount(new BigDecimal("0"))
                    .validFrom(LocalDate.now().minusDays(1)).validTo(LocalDate.now().plusYears(1))
                    .active(true).usageLimit(1000).usedCount(0).build());
        }
        if (!promoCodeRepository.existsByCode("NEWUSER10")) {
            promoCodeRepository.save(PromoCode.builder()
                    .code("NEWUSER10").description("10% off exclusively for new users on first booking")
                    .discountType(PromoCode.DiscountType.PERCENTAGE).discountValue(new BigDecimal("10"))
                    .minBookingAmount(new BigDecimal("0"))
                    .validFrom(LocalDate.now().minusDays(1)).validTo(LocalDate.now().plusYears(1))
                    .active(true).usageLimit(1000).usedCount(0).build());
        }
    }
}
