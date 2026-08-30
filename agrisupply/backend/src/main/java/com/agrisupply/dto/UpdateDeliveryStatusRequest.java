package com.agrisupply.dto;

import com.agrisupply.entity.OrderStatus;
import jakarta.validation.constraints.NotNull;

public class UpdateDeliveryStatusRequest {

    @NotNull(message = "Delivery status is required")
    private OrderStatus status;

    private String notes;

    private String proofOfDelivery;

    public UpdateDeliveryStatusRequest() {
    }

    public UpdateDeliveryStatusRequest(OrderStatus status, String notes, String proofOfDelivery) {
        this.status = status;
        this.notes = notes;
        this.proofOfDelivery = proofOfDelivery;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public void setStatus(OrderStatus status) {
        this.status = status;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public String getProofOfDelivery() {
        return proofOfDelivery;
    }

    public void setProofOfDelivery(String proofOfDelivery) {
        this.proofOfDelivery = proofOfDelivery;
    }
}
