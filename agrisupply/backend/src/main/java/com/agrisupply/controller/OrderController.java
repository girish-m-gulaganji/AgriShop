package com.agrisupply.controller;

import com.agrisupply.dto.ApiResponse;
import com.agrisupply.dto.OrderDTO;
import com.agrisupply.dto.PlaceOrderRequest;
import com.agrisupply.entity.OrderStatus;
import com.agrisupply.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/checkout/{farmerId}")
    public ResponseEntity<ApiResponse<OrderDTO>> placeOrder(
            @PathVariable Long farmerId,
            @Valid @RequestBody PlaceOrderRequest request) {

        OrderDTO order = orderService.placeOrder(farmerId, request);
        return new ResponseEntity<>(
                ApiResponse.success("Order placed successfully", order),
                HttpStatus.CREATED
        );
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<ApiResponse<OrderDTO>> getOrderById(@PathVariable Long orderId) {
        OrderDTO order = orderService.getOrderById(orderId);
        return ResponseEntity.ok(ApiResponse.success("Order details retrieved successfully", order));
    }

    @GetMapping("/number/{orderNumber}")
    public ResponseEntity<ApiResponse<OrderDTO>> getOrderByOrderNumber(@PathVariable String orderNumber) {
        OrderDTO order = orderService.getOrderByOrderNumber(orderNumber);
        return ResponseEntity.ok(ApiResponse.success("Order retrieved successfully", order));
    }

    @GetMapping("/farmer/{farmerId}")
    public ResponseEntity<ApiResponse<Page<OrderDTO>>> getOrdersByFarmer(
            @PathVariable Long farmerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Page<OrderDTO> orders = orderService.getOrdersByFarmer(farmerId, page, size);
        return ResponseEntity.ok(ApiResponse.success("Farmer orders retrieved successfully", orders));
    }

    @PatchMapping("/{orderId}/status")
    public ResponseEntity<ApiResponse<OrderDTO>> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestParam OrderStatus status) {

        OrderDTO updatedOrder = orderService.updateOrderStatus(orderId, status);
        return ResponseEntity.ok(ApiResponse.success("Order status updated successfully", updatedOrder));
    }

    @PostMapping("/{orderId}/cancel")
    public ResponseEntity<ApiResponse<OrderDTO>> cancelOrder(
            @PathVariable Long orderId,
            @RequestParam Long farmerId) {

        OrderDTO cancelledOrder = orderService.cancelOrder(orderId, farmerId);
        return ResponseEntity.ok(ApiResponse.success("Order cancelled successfully", cancelledOrder));
    }
}
