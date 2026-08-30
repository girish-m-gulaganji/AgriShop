package com.agrisupply.service.impl;

import com.agrisupply.dto.*;
import com.agrisupply.entity.*;
import com.agrisupply.exception.ResourceNotFoundException;
import com.agrisupply.repository.OrderRepository;
import com.agrisupply.repository.ProductRepository;
import com.agrisupply.repository.UserRepository;
import com.agrisupply.service.AdminDashboardService;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class AdminDashboardServiceImpl implements AdminDashboardService {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;

    public AdminDashboardServiceImpl(UserRepository userRepository,
                                     ProductRepository productRepository,
                                     OrderRepository orderRepository) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public AdminDashboardDTO getAdminDashboardMetrics() {
        long totalUsers = userRepository.count();
        long totalFarmers = userRepository.countByRole(Role.FARMER);
        long totalSellers = userRepository.countByRole(Role.SELLER);
        long totalDeliveryAgents = userRepository.countByRole(Role.DELIVERY_AGENT);
        long totalProducts = productRepository.count();
        long totalOrders = orderRepository.count();

        List<Order> allOrders = orderRepository.findAll();

        BigDecimal totalPlatformRevenue = allOrders.stream()
                .filter(o -> o.getStatus() != OrderStatus.CANCELLED)
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long pendingOrdersCount = allOrders.stream().filter(o -> o.getStatus() == OrderStatus.PENDING).count();
        long shippedOrdersCount = allOrders.stream().filter(o -> o.getStatus() == OrderStatus.SHIPPED || o.getStatus() == OrderStatus.OUT_FOR_DELIVERY).count();
        long deliveredOrdersCount = allOrders.stream().filter(o -> o.getStatus() == OrderStatus.DELIVERED).count();
        long cancelledOrdersCount = allOrders.stream().filter(o -> o.getStatus() == OrderStatus.CANCELLED).count();

        List<OrderDTO> recentOrders = orderRepository.findAll(PageRequest.of(0, 5, Sort.by("createdAt").descending()))
                .getContent().stream()
                .map(this::mapOrderToDTO)
                .collect(Collectors.toList());

        return new AdminDashboardDTO(
                totalUsers,
                totalFarmers,
                totalSellers,
                totalDeliveryAgents,
                totalProducts,
                totalOrders,
                totalPlatformRevenue,
                pendingOrdersCount,
                shippedOrdersCount,
                deliveredOrdersCount,
                cancelledOrdersCount,
                recentOrders
        );
    }

    @Override
    public UserDTO toggleUserStatus(Long userId, boolean enabled) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        user.setEnabled(enabled);
        User updatedUser = userRepository.save(user);

        UserDTO dto = new UserDTO();
        dto.setId(updatedUser.getId());
        dto.setName(updatedUser.getName());
        dto.setEmail(updatedUser.getEmail());
        dto.setPhone(updatedUser.getPhone());
        dto.setRole(updatedUser.getRole());
        dto.setEnabled(updatedUser.isEnabled());
        return dto;
    }

    private OrderDTO mapOrderToDTO(Order order) {
        Address addr = order.getShippingAddress();
        AddressDTO addressDTO = new AddressDTO(
                addr.getId(),
                addr.getUser().getId(),
                addr.getFullName(),
                addr.getPhone(),
                addr.getStreetAddress(),
                addr.getVillageOrCity(),
                addr.getDistrict(),
                addr.getState(),
                addr.getPincode(),
                addr.getIsDefault(),
                addr.getCreatedAt()
        );

        User farmer = order.getFarmer();
        UserDTO farmerDTO = new UserDTO();
        farmerDTO.setId(farmer.getId());
        farmerDTO.setName(farmer.getName());
        farmerDTO.setEmail(farmer.getEmail());
        farmerDTO.setPhone(farmer.getPhone());
        farmerDTO.setRole(farmer.getRole());
        farmerDTO.setEnabled(farmer.isEnabled());

        List<OrderItemDTO> itemDTOs = order.getItems().stream()
                .map(item -> new OrderItemDTO(
                        item.getId(),
                        item.getProduct().getId(),
                        item.getProductName(),
                        item.getProduct().getImageUrl(),
                        item.getProduct().getUnit(),
                        item.getSeller().getId(),
                        item.getSeller().getName(),
                        item.getPrice(),
                        item.getQuantity(),
                        item.getSubtotal()
                ))
                .collect(Collectors.toList());

        return new OrderDTO(
                order.getId(),
                order.getOrderNumber(),
                farmerDTO,
                addressDTO,
                itemDTOs,
                order.getTotalAmount(),
                order.getStatus(),
                order.getPaymentStatus(),
                order.getPaymentMethod(),
                order.getDeliveryNotes(),
                order.getCreatedAt(),
                order.getUpdatedAt()
        );
    }
}
