package com.carrental.service;

import com.carrental.dto.BookingDto;
import com.carrental.model.Booking;
import com.carrental.model.User;
import com.carrental.model.Vehicle;
import com.carrental.repository.BookingRepository;
import com.carrental.repository.UserRepository;
import com.carrental.repository.VehicleRepository;
import com.carrental.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BookingService {

    private static final BigDecimal INSURANCE_DAILY = new BigDecimal("5.00");
    private static final BigDecimal GPS_DAILY = new BigDecimal("3.00");
    private static final BigDecimal CHILD_SEAT_DAILY = new BigDecimal("2.00");

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PromoCodeService promoCodeService;

    @Autowired
    private PaymentRepository paymentRepository;

    @Transactional
    public BookingDto createBooking(BookingDto dto) {
        // Check vehicle availability
        if (bookingRepository.isVehicleBooked(dto.getVehicleId(), dto.getPickupDate(), dto.getDropDate())) {
            throw new RuntimeException("Vehicle is not available for the selected dates");
        }

        User customer = userRepository.findById(dto.getCustomerId())
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        Vehicle vehicle = vehicleRepository.findById(dto.getVehicleId())
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));

        // Calculate pricing
        long days = ChronoUnit.DAYS.between(dto.getPickupDate(), dto.getDropDate());
        if (days <= 0) {
            throw new RuntimeException("Drop date must be after pickup date");
        }

        BigDecimal basePrice = calculateBasePrice(vehicle.getPricePerDay(), days);
        BigDecimal additionalCharges = calculateAdditionalCharges(dto, days);
        BigDecimal subtotal = basePrice.add(additionalCharges);

        // Apply promo code discount
        BigDecimal discountAmount = BigDecimal.ZERO;
        StringBuilder appliedPromo = new StringBuilder();
        if (dto.getPromoCode() != null && !dto.getPromoCode().trim().isEmpty()) {
            String[] codes = dto.getPromoCode().split(",");
            for (String c : codes) {
                String trimmedCode = c.trim().toUpperCase();
                if (!trimmedCode.isEmpty()) {
                    try {
                        BigDecimal dist = promoCodeService.validateAndCalculateDiscount(trimmedCode, subtotal);
                        discountAmount = discountAmount.add(dist); // Additive discount
                        if (appliedPromo.length() > 0) appliedPromo.append(",");
                        appliedPromo.append(trimmedCode);
                        promoCodeService.incrementUsage(trimmedCode);
                    } catch (RuntimeException e) {
                        throw new RuntimeException("Promo code error (" + trimmedCode + "): " + e.getMessage());
                    }
                }
            }
        }

        BigDecimal totalPrice = subtotal.subtract(discountAmount).max(BigDecimal.ZERO);

        Booking booking = Booking.builder()
                .customer(customer)
                .vehicle(vehicle)
                .pickupDate(dto.getPickupDate())
                .dropDate(dto.getDropDate())
                .totalPrice(totalPrice)
                .insurance(dto.isInsurance())
                .gps(dto.isGps())
                .childSeat(dto.isChildSeat())
                .additionalCharges(additionalCharges)
                .promoCode(appliedPromo.length() > 0 ? appliedPromo.toString() : null)
                .discountAmount(discountAmount)
                .bookingStatus(Booking.BookingStatus.BOOKED)
                .build();

        booking = bookingRepository.save(booking);

        vehicle.setVehicleStatus(Vehicle.VehicleStatus.RENTED);
        vehicleRepository.save(vehicle);

        return toDto(booking);
    }

    private BigDecimal calculateBasePrice(BigDecimal pricePerDay, long days) {
        // Removed implicit monthly/weekly discount to require explicit Promo Codes
        return pricePerDay.multiply(BigDecimal.valueOf(days))
                .setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal calculateAdditionalCharges(BookingDto dto, long days) {
        BigDecimal charges = BigDecimal.ZERO;
        if (dto.isInsurance()) charges = charges.add(INSURANCE_DAILY.multiply(BigDecimal.valueOf(days)));
        if (dto.isGps()) charges = charges.add(GPS_DAILY.multiply(BigDecimal.valueOf(days)));
        if (dto.isChildSeat()) charges = charges.add(CHILD_SEAT_DAILY.multiply(BigDecimal.valueOf(days)));
        return charges.setScale(2, RoundingMode.HALF_UP);
    }

    public List<BookingDto> getAllBookings() {
        return bookingRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public BookingDto getBookingById(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        return toDto(booking);
    }

    public List<BookingDto> getBookingsByCustomer(Long customerId) {
        return bookingRepository.findByCustomerId(customerId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public BookingDto cancelBooking(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (booking.getBookingStatus() == Booking.BookingStatus.CANCELLED) {
            throw new RuntimeException("Booking is already cancelled");
        }

        booking.setBookingStatus(Booking.BookingStatus.CANCELLED);
        booking = bookingRepository.save(booking);
        
        Vehicle vehicle = booking.getVehicle();
        vehicle.setVehicleStatus(Vehicle.VehicleStatus.AVAILABLE);
        vehicleRepository.save(vehicle);

        // Revenue adjustment: Mark completed payments as REFUNDED
        paymentRepository.findByBookingBookingId(id).ifPresent(payment -> {
            if (payment.getPaymentStatus() == com.carrental.model.Payment.PaymentStatus.COMPLETED) {
                payment.setPaymentStatus(com.carrental.model.Payment.PaymentStatus.REFUNDED);
                paymentRepository.save(payment);
            }
        });
        
        return toDto(booking);
    }

    @Transactional
    public BookingDto takeCar(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (booking.getBookingStatus() != Booking.BookingStatus.BOOKED) {
            throw new RuntimeException("Car can only be taken if booking is in BOOKED status");
        }

        booking.setBookingStatus(Booking.BookingStatus.ACTIVE);
        booking = bookingRepository.save(booking);
        
        return toDto(booking);
    }

    @Transactional
    public BookingDto completeBooking(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        booking.setBookingStatus(Booking.BookingStatus.COMPLETED);
        booking = bookingRepository.save(booking);
        
        Vehicle vehicle = booking.getVehicle();
        vehicle.setVehicleStatus(Vehicle.VehicleStatus.AVAILABLE);
        vehicleRepository.save(vehicle);
        
        return toDto(booking);
    }

    public BigDecimal calculatePrice(Long vehicleId, LocalDate pickupDate, LocalDate dropDate,
                                      boolean insurance, boolean gps, boolean childSeat) {
        Vehicle vehicle = vehicleRepository.findById(vehicleId)
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));

        long days = ChronoUnit.DAYS.between(pickupDate, dropDate);
        if (days <= 0) days = 1;

        BigDecimal basePrice = calculateBasePrice(vehicle.getPricePerDay(), days);

        BookingDto tempDto = BookingDto.builder()
                .insurance(insurance).gps(gps).childSeat(childSeat).build();
        BigDecimal additionalCharges = calculateAdditionalCharges(tempDto, days);

        return basePrice.add(additionalCharges);
    }

    @Transactional
    public void deleteBooking(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        if (booking.getBookingStatus() == Booking.BookingStatus.BOOKED || booking.getBookingStatus() == Booking.BookingStatus.ACTIVE) {
            Vehicle vehicle = booking.getVehicle();
            vehicle.setVehicleStatus(Vehicle.VehicleStatus.AVAILABLE);
            vehicleRepository.save(vehicle);
        }
        bookingRepository.delete(booking);
    }

    private BookingDto toDto(Booking booking) {
        String payStatus = "N/A";
        String payMethod = "N/A";
        Long payId = null;
        java.util.Optional<com.carrental.model.Payment> paymentOpt = paymentRepository.findByBookingBookingId(booking.getBookingId());
        if (paymentOpt.isPresent()) {
            payStatus = paymentOpt.get().getPaymentStatus().name();
            payMethod = paymentOpt.get().getPaymentMethod().name();
            payId = paymentOpt.get().getPaymentId();
        }

        return BookingDto.builder()
                .bookingId(booking.getBookingId())
                .customerId(booking.getCustomer().getId())
                .customerName(booking.getCustomer().getName())
                .customerPhone(booking.getCustomer().getPhone())
                .vehicleId(booking.getVehicle().getVehicleId())
                .vehicleBrand(booking.getVehicle().getBrand())
                .vehicleModel(booking.getVehicle().getModel())
                .pickupDate(booking.getPickupDate())
                .dropDate(booking.getDropDate())
                .totalPrice(booking.getTotalPrice())
                .bookingStatus(booking.getBookingStatus().name())
                .insurance(booking.isInsurance())
                .gps(booking.isGps())
                .childSeat(booking.isChildSeat())
                .additionalCharges(booking.getAdditionalCharges())
                .promoCode(booking.getPromoCode())
                .discountAmount(booking.getDiscountAmount())
                .createdAt(booking.getCreatedAt() != null ? booking.getCreatedAt().toString() : null)
                .paymentStatus(payStatus)
                .paymentMethod(payMethod)
                .paymentId(payId)
                .build();
    }
}
