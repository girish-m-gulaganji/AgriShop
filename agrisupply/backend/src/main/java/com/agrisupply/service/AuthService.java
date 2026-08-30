package com.agrisupply.service;

import com.agrisupply.dto.CreateUserRequest;
import com.agrisupply.dto.JwtAuthResponse;
import com.agrisupply.dto.LoginRequest;
import com.agrisupply.dto.UserDTO;

public interface AuthService {
    UserDTO register(CreateUserRequest request);
    JwtAuthResponse login(LoginRequest request);
}
