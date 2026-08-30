package com.agrisupply.service;

import com.agrisupply.dto.AddressDTO;
import com.agrisupply.dto.CreateAddressRequest;

import java.util.List;

public interface AddressService {
    AddressDTO createAddress(Long userId, CreateAddressRequest request);

    List<AddressDTO> getUserAddresses(Long userId);

    AddressDTO getAddressById(Long id);

    AddressDTO updateAddress(Long id, CreateAddressRequest request);

    void deleteAddress(Long id);
}
