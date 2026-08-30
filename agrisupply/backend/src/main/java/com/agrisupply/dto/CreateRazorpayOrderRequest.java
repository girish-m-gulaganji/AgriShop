package com.agrisupply.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class CreateRazorpayOrderRequest {

    @NotNull(message = "Payment amount is required")
    @DecimalMin(value = "1.00", message = "Amount must be at least 1.00 INR")
    private BigDecimal amount;

    private String currency = "INR";

    private String receipt;

    public CreateRazorpayOrderRequest() {
    }

    public CreateRazorpayOrderRequest(BigDecimal amount, String currency, String receipt) {
        this.amount = amount;
        this.currency = currency != null ? currency : "INR";
        this.receipt = receipt;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getReceipt() {
        return receipt;
    }

    public void setReceipt(String receipt) {
        this.receipt = receipt;
    }
}
