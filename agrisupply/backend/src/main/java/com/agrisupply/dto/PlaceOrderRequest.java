package com.agrisupply.dto;

import jakarta.validation.constraints.NotNull;

public class PlaceOrderRequest {

    @NotNull(message = "Shipping address ID is required")
    private Long addressId;

    private String paymentMethod = "COD";

    private String deliveryNotes;

    public PlaceOrderRequest() {
    }

    public PlaceOrderRequest(Long addressId, String paymentMethod, String deliveryNotes) {
        this.addressId = addressId;
        this.paymentMethod = paymentMethod != null ? paymentMethod : "COD";
        this.deliveryNotes = deliveryNotes;
    }

    public Long getAddressId() {
        return addressId;
    }

    public void setAddressId(Long addressId) {
        this.addressId = addressId;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getDeliveryNotes() {
        return deliveryNotes;
    }

    public void setDeliveryNotes(String deliveryNotes) {
        this.deliveryNotes = deliveryNotes;
    }
}
