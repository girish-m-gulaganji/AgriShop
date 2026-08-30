package com.agrisupply.service.impl;

import com.agrisupply.dto.*;
import com.agrisupply.entity.*;
import com.agrisupply.exception.BadRequestException;
import com.agrisupply.exception.ResourceNotFoundException;
import com.agrisupply.repository.*;
import com.agrisupply.service.OrderService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
@Transactional
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final AddressRepository addressRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public OrderServiceImpl(OrderRepository orderRepository,
                            AddressRepository addressRepository,
                            CartRepository cartRepository,
                            UserRepository userRepository,
                            ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.addressRepository = addressRepository;
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    @Override
    public OrderDTO placeOrder(Long farmerId, PlaceOrderRequest request) {
        User farmer = userRepository.findById(farmerId)
                .orElseThrow(() -> new ResourceNotFoundException("User (Farmer)", "id", farmerId));

        Address shippingAddress = addressRepository.findById(request.getAddressId())
                .orElseThrow(() -> new ResourceNotFoundException("Address", "id", request.getAddressId()));

        if (!shippingAddress.getUser().getId().equals(farmerId)) {
            throw new BadRequestException("Selected shipping address does not belong to user");
        }

        Cart cart = cartRepository.findByUserId(farmerId)
                .orElseThrow(() -> new BadRequestException("No active cart found for user ID: " + farmerId));

        if (cart.getItems() == null || cart.getItems().isEmpty()) {
            throw new BadRequestException("Cannot place order with an empty shopping cart");
        }

        // Generate unique order number
        String orderNumber = generateOrderNumber();

        Order order = new Order();
        order.setOrderNumber(orderNumber);
        order.setFarmer(farmer);
        order.setShippingAddress(shippingAddress);
        order.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "COD");
        order.setDeliveryNotes(request.getDeliveryNotes());
        order.setStatus(OrderStatus.PENDING);
        order.setPaymentStatus("COD".equalsIgnoreCase(request.getPaymentMethod()) ? PaymentStatus.PENDING : PaymentStatus.COMPLETED);

        // Process cart items -> order items & deduct stock
        BigDecimal calculatedTotal = BigDecimal.ZERO;
        for (CartItem cartItem : cart.getItems()) {
            Product product = cartItem.getProduct();

            if (!product.isActive()) {
                throw new BadRequestException("Product '" + product.getName() + "' is no longer active");
            }

            if (cartItem.getQuantity() > product.getStockQuantity()) {
                throw new BadRequestException("Insufficient stock for product '" + product.getName() + "'. Available: " + product.getStockQuantity() + ", Requested: " + cartItem.getQuantity());
            }

            // Deduct product stock
            product.setStockQuantity(product.getStockQuantity() - cartItem.getQuantity());
            productRepository.save(product);

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setSeller(product.getSeller());
            orderItem.setProductName(product.getName());
            orderItem.setPrice(cartItem.getPrice());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setSubtotal(cartItem.getSubtotal());

            order.getItems().add(orderItem);
            calculatedTotal = calculatedTotal.add(cartItem.getSubtotal());
        }

        order.setTotalAmount(calculatedTotal);
        Order savedOrder = orderRepository.save(order);

        // Clear cart after placing order
        cart.getItems().clear();
        cart.setTotalAmount(BigDecimal.ZERO);
        cartRepository.save(cart);

        return mapToDTO(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDTO getOrderById(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", orderId));
        return mapToDTO(order);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDTO getOrderByOrderNumber(String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "orderNumber", orderNumber));
        return mapToDTO(order);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<OrderDTO> getOrdersByFarmer(Long farmerId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Order> orders = orderRepository.findByFarmerId(farmerId, pageable);
        return orders.map(this::mapToDTO);
    }

    @Override
    public OrderDTO updateOrderStatus(Long orderId, OrderStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", orderId));

        order.setStatus(status);
        if (status == OrderStatus.DELIVERED) {
            order.setPaymentStatus(PaymentStatus.COMPLETED);
        }

        Order updatedOrder = orderRepository.save(order);
        return mapToDTO(updatedOrder);
    }

    @Override
    public OrderDTO cancelOrder(Long orderId, Long farmerId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", orderId));

        if (!order.getFarmer().getId().equals(farmerId)) {
            throw new BadRequestException("Order does not belong to specified farmer");
        }

        if (order.getStatus() == OrderStatus.SHIPPED || order.getStatus() == OrderStatus.DELIVERED) {
            throw new BadRequestException("Order cannot be cancelled after it has been shipped or delivered");
        }

        order.setStatus(OrderStatus.CANCELLED);

        // Restore product stock
        for (OrderItem item : order.getItems()) {
            Product product = item.getProduct();
            product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
            productRepository.save(product);
        }

        Order cancelledOrder = orderRepository.save(order);
        return mapToDTO(cancelledOrder);
    }

    private String generateOrderNumber() {
        String datePart = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        int randomPart = 1000 + new Random().nextInt(9000);
        return "AGRI-" + datePart + "-" + randomPart;
    }

    private OrderDTO mapToDTO(Order order) {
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
