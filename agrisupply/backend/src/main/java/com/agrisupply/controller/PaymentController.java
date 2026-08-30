package com.agrisupply.controller;

import com.agrisupply.dto.ApiResponse;
import com.agrisupply.dto.CreateRazorpayOrderRequest;
import com.agrisupply.dto.PaymentVerificationRequest;
import com.agrisupply.dto.RazorpayOrderResponse;
import com.agrisupply.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "*")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/create-razorpay-order")
    public ResponseEntity<ApiResponse<RazorpayOrderResponse>> createRazorpayOrder(
            @Valid @RequestBody CreateRazorpayOrderRequest request) {

        RazorpayOrderResponse response = paymentService.createRazorpayOrder(request);
        return ResponseEntity.ok(ApiResponse.success("Razorpay order created successfully", response));
    }

    @PostMapping("/verify")
    public ResponseEntity<ApiResponse<Boolean>> verifyPayment(
            @Valid @RequestBody PaymentVerificationRequest request) {

        boolean isVerified = paymentService.verifyPaymentSignature(request);
        return ResponseEntity.ok(ApiResponse.success("Payment signature verified successfully", isVerified));
    }
}
