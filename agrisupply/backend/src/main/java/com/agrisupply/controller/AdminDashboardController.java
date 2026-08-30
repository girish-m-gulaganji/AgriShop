package com.agrisupply.controller;

import com.agrisupply.dto.AdminDashboardDTO;
import com.agrisupply.dto.ApiResponse;
import com.agrisupply.dto.UserDTO;
import com.agrisupply.service.AdminDashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminDashboardController {

    private final AdminDashboardService adminDashboardService;

    public AdminDashboardController(AdminDashboardService adminDashboardService) {
        this.adminDashboardService = adminDashboardService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<AdminDashboardDTO>> getAdminDashboardMetrics() {
        AdminDashboardDTO metrics = adminDashboardService.getAdminDashboardMetrics();
        return ResponseEntity.ok(ApiResponse.success("Admin system metrics retrieved successfully", metrics));
    }

    @PatchMapping("/users/{userId}/toggle-status")
    public ResponseEntity<ApiResponse<UserDTO>> toggleUserStatus(
            @PathVariable Long userId,
            @RequestParam boolean enabled) {

        UserDTO updatedUser = adminDashboardService.toggleUserStatus(userId, enabled);
        return ResponseEntity.ok(ApiResponse.success("User access status updated successfully", updatedUser));
    }
}
