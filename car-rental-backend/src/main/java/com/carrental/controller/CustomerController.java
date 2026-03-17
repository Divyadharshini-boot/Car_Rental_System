package com.carrental.controller;

import com.carrental.model.User;
import com.carrental.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllCustomers() {
        List<Map<String, Object>> customers = userRepository.findAll().stream()
                .filter(u -> u.getRole() == User.Role.CUSTOMER)
                .map(this::toCustomerMap)
                .collect(Collectors.toList());
        return ResponseEntity.ok(customers);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getCustomerById(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(u -> ResponseEntity.ok(toCustomerMap(u)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/profile")
    public ResponseEntity<?> updateCustomerProfile(@PathVariable Long id, @RequestBody com.carrental.dto.ProfileUpdateRequest request) {
        return userRepository.findById(id).map(user -> {
            user.setName(request.getName());
            user.setPhone(request.getPhone());
            user.setDob(request.getDob());
            
            if (request.getProfilePic() != null) user.setProfilePic(request.getProfilePic());
            if (request.getDlFront() != null) user.setDlFront(request.getDlFront());
            if (request.getDlBack() != null) user.setDlBack(request.getDlBack());
            
            user.setProfileCompleted(true);
            userRepository.save(user);
            return ResponseEntity.ok(toCustomerMap(user));
        }).orElse(ResponseEntity.notFound().build());
    }

    private Map<String, Object> toCustomerMap(User user) {
        Map<String, Object> map = new java.util.HashMap<>(Map.of(
                "id", user.getId(),
                "name", user.getName() != null ? user.getName() : "",
                "email", user.getEmail() != null ? user.getEmail() : "",
                "phone", user.getPhone() != null ? user.getPhone() : "",
                "role", user.getRole().name()
        ));
        map.put("dob", user.getDob());
        map.put("profilePic", user.getProfilePic());
        map.put("dlFront", user.getDlFront());
        map.put("dlBack", user.getDlBack());
        map.put("profileCompleted", user.isProfileCompleted());
        return map;
    }
}
