package com.agrisupply.controller;

import com.agrisupply.dto.ApiResponse;
import com.agrisupply.dto.AssignDeliveryRequest;
import com.agrisupply.dto.DeliveryAssignmentDTO;
import com.agrisupply.dto.UpdateDeliveryStatusRequest;
import com.agrisupply.entity.OrderStatus;
import com.agrisupply.service.DeliveryService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/deliveries")
@CrossOrigin(origins = "*")
public class DeliveryController {

    private final DeliveryService deliveryService;

    public DeliveryController(DeliveryService deliveryService) {
        this.deliveryService = deliveryService;
    }

    @PostMapping("/assign")
    public ResponseEntity<ApiResponse<DeliveryAssignmentDTO>> assignDeliveryAgent(
            @Valid @RequestBody AssignDeliveryRequest request) {

        DeliveryAssignmentDTO assignment = deliveryService.assignDeliveryAgent(request);
        return new ResponseEntity<>(
                ApiResponse.success("Delivery agent assigned successfully", assignment),
                HttpStatus.CREATED
        );
    }

    @GetMapping("/agent/{deliveryAgentId}")
    public ResponseEntity<ApiResponse<Page<DeliveryAssignmentDTO>>> getAgentDeliveries(
            @PathVariable Long deliveryAgentId,
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Page<DeliveryAssignmentDTO> deliveries = deliveryService.getAgentDeliveries(deliveryAgentId, status, page, size);
        return ResponseEntity.ok(ApiResponse.success("Agent deliveries retrieved successfully", deliveries));
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<ApiResponse<DeliveryAssignmentDTO>> getDeliveryByOrderId(@PathVariable Long orderId) {
        DeliveryAssignmentDTO delivery = deliveryService.getDeliveryByOrderId(orderId);
        return ResponseEntity.ok(ApiResponse.success("Order delivery info retrieved successfully", delivery));
    }

    @PatchMapping("/{assignmentId}/status")
    public ResponseEntity<ApiResponse<DeliveryAssignmentDTO>> updateDeliveryStatus(
            @PathVariable Long assignmentId,
            @RequestParam(required = false) Long deliveryAgentId,
            @Valid @RequestBody UpdateDeliveryStatusRequest request) {

        DeliveryAssignmentDTO updatedDelivery = deliveryService.updateDeliveryStatus(assignmentId, deliveryAgentId, request);
        return ResponseEntity.ok(ApiResponse.success("Delivery status updated successfully", updatedDelivery));
    }
}
