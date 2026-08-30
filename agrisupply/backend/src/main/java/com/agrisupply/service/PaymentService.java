package com.agrisupply.service;

import com.agrisupply.dto.CreateRazorpayOrderRequest;
import com.agrisupply.dto.PaymentVerificationRequest;
import com.agrisupply.dto.RazorpayOrderResponse;

public interface PaymentService {
    RazorpayOrderResponse createRazorpayOrder(CreateRazorpayOrderRequest request);

    boolean verifyPaymentSignature(PaymentVerificationRequest request);
}
