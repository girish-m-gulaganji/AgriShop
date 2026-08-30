package com.agrisupply.service;

import com.agrisupply.dto.AdminDashboardDTO;
import com.agrisupply.dto.UserDTO;

public interface AdminDashboardService {
    AdminDashboardDTO getAdminDashboardMetrics();

    UserDTO toggleUserStatus(Long userId, boolean enabled);
}
