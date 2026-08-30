package com.agrisupply.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class AssignDeliveryRequest {

    @NotNull(message = "Order ID is required")
    private Long orderId;

    @NotNull(message = "Delivery Agent ID is required")
    private Long deliveryAgentId;

    private LocalDate estimatedDeliveryDate;

    private String notes;

    public AssignDeliveryRequest() {
    }

    public AssignDeliveryRequest(Long orderId, Long deliveryAgentId, LocalDate estimatedDeliveryDate, String notes) {
        this.orderId = orderId;
        this.deliveryAgentId = deliveryAgentId;
        this.estimatedDeliveryDate = estimatedDeliveryDate;
        this.notes = notes;
    }

    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public Long getDeliveryAgentId() {
        return deliveryAgentId;
    }

    public void setDeliveryAgentId(Long deliveryAgentId) {
        this.deliveryAgentId = deliveryAgentId;
    }

    public LocalDate getEstimatedDeliveryDate() {
        return estimatedDeliveryDate;
    }

    public void setEstimatedDeliveryDate(LocalDate estimatedDeliveryDate) {
        this.estimatedDeliveryDate = estimatedDeliveryDate;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
