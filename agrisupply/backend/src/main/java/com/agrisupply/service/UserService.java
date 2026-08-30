package com.agrisupply.service;

import com.agrisupply.dto.CreateUserRequest;
import com.agrisupply.dto.UpdateUserRequest;
import com.agrisupply.dto.UserDTO;
import com.agrisupply.entity.Role;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface UserService {

    UserDTO createUser(CreateUserRequest request);

    UserDTO getUserById(Long id);

    UserDTO getUserByEmail(String email);

    Page<UserDTO> getAllUsers(Role role, Pageable pageable);

    UserDTO updateUser(Long id, UpdateUserRequest request);

    void deleteUser(Long id);

    UserDTO toggleUserStatus(Long id);
}
