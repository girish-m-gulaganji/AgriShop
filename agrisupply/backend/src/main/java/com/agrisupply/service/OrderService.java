package com.agrisupply.service;

import com.agrisupply.dto.OrderDTO;
import com.agrisupply.dto.PlaceOrderRequest;
import com.agrisupply.entity.OrderStatus;
import org.springframework.data.domain.Page;

public interface OrderService {
    OrderDTO placeOrder(Long farmerId, PlaceOrderRequest request);

    OrderDTO getOrderById(Long orderId);

    OrderDTO getOrderByOrderNumber(String orderNumber);

    Page<OrderDTO> getOrdersByFarmer(Long farmerId, int page, int size);

    OrderDTO updateOrderStatus(Long orderId, OrderStatus status);

    OrderDTO cancelOrder(Long orderId, Long farmerId);
}
