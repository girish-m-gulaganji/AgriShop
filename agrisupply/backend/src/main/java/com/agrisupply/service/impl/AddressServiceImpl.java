package com.agrisupply.service.impl;

import com.agrisupply.dto.AddressDTO;
import com.agrisupply.dto.CreateAddressRequest;
import com.agrisupply.entity.Address;
import com.agrisupply.entity.User;
import com.agrisupply.exception.ResourceNotFoundException;
import com.agrisupply.repository.AddressRepository;
import com.agrisupply.repository.UserRepository;
import com.agrisupply.service.AddressService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class AddressServiceImpl implements AddressService {

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    public AddressServiceImpl(AddressRepository addressRepository, UserRepository userRepository) {
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
    }

    @Override
    public AddressDTO createAddress(Long userId, CreateAddressRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        // If new address is marked default, unset other defaults
        if (Boolean.TRUE.equals(request.getIsDefault())) {
            unsetOtherDefaults(userId);
        }

        Address address = new Address();
        address.setUser(user);
        address.setFullName(request.getFullName());
        address.setPhone(request.getPhone());
        address.setStreetAddress(request.getStreetAddress());
        address.setVillageOrCity(request.getVillageOrCity());
        address.setDistrict(request.getDistrict());
        address.setState(request.getState());
        address.setPincode(request.getPincode());
        address.setIsDefault(request.getIsDefault() != null ? request.getIsDefault() : false);

        Address savedAddress = addressRepository.save(address);
        return mapToDTO(savedAddress);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AddressDTO> getUserAddresses(Long userId) {
        return addressRepository.findByUserId(userId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public AddressDTO getAddressById(Long id) {
        Address address = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Address", "id", id));
        return mapToDTO(address);
    }

    @Override
    public AddressDTO updateAddress(Long id, CreateAddressRequest request) {
        Address address = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Address", "id", id));

        if (Boolean.TRUE.equals(request.getIsDefault())) {
            unsetOtherDefaults(address.getUser().getId());
        }

        address.setFullName(request.getFullName());
        address.setPhone(request.getPhone());
        address.setStreetAddress(request.getStreetAddress());
        address.setVillageOrCity(request.getVillageOrCity());
        address.setDistrict(request.getDistrict());
        address.setState(request.getState());
        address.setPincode(request.getPincode());
        address.setIsDefault(request.getIsDefault() != null ? request.getIsDefault() : address.getIsDefault());

        Address updatedAddress = addressRepository.save(address);
        return mapToDTO(updatedAddress);
    }

    @Override
    public void deleteAddress(Long id) {
        Address address = addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Address", "id", id));
        addressRepository.delete(address);
    }

    private void unsetOtherDefaults(Long userId) {
        addressRepository.findByUserId(userId).forEach(addr -> {
            addr.setIsDefault(false);
            addressRepository.save(addr);
        });
    }

    private AddressDTO mapToDTO(Address address) {
        return new AddressDTO(
                address.getId(),
                address.getUser().getId(),
                address.getFullName(),
                address.getPhone(),
                address.getStreetAddress(),
                address.getVillageOrCity(),
                address.getDistrict(),
                address.getState(),
                address.getPincode(),
                address.getIsDefault(),
                address.getCreatedAt()
        );
    }
}
