package com.agrisupply.controller;

import com.agrisupply.dto.AddressDTO;
import com.agrisupply.dto.ApiResponse;
import com.agrisupply.dto.CreateAddressRequest;
import com.agrisupply.service.AddressService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
@CrossOrigin(origins = "*")
public class AddressController {

    private final AddressService addressService;

    public AddressController(AddressService addressService) {
        this.addressService = addressService;
    }

    @PostMapping("/{userId}")
    public ResponseEntity<ApiResponse<AddressDTO>> createAddress(
            @PathVariable Long userId,
            @Valid @RequestBody CreateAddressRequest request) {

        AddressDTO createdAddress = addressService.createAddress(userId, request);
        return new ResponseEntity<>(
                ApiResponse.success("Address added successfully", createdAddress),
                HttpStatus.CREATED
        );
    }

    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<List<AddressDTO>>> getUserAddresses(@PathVariable Long userId) {
        List<AddressDTO> addresses = addressService.getUserAddresses(userId);
        return ResponseEntity.ok(ApiResponse.success("User addresses retrieved successfully", addresses));
    }

    @GetMapping("/detail/{id}")
    public ResponseEntity<ApiResponse<AddressDTO>> getAddressById(@PathVariable Long id) {
        AddressDTO address = addressService.getAddressById(id);
        return ResponseEntity.ok(ApiResponse.success("Address details retrieved successfully", address));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AddressDTO>> updateAddress(
            @PathVariable Long id,
            @Valid @RequestBody CreateAddressRequest request) {

        AddressDTO updatedAddress = addressService.updateAddress(id, request);
        return ResponseEntity.ok(ApiResponse.success("Address updated successfully", updatedAddress));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(@PathVariable Long id) {
        addressService.deleteAddress(id);
        return ResponseEntity.ok(ApiResponse.success("Address deleted successfully", null));
    }
}
