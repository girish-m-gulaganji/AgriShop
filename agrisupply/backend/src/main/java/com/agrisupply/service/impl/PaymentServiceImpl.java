package com.agrisupply.service.impl;

import com.agrisupply.dto.CreateRazorpayOrderRequest;
import com.agrisupply.dto.PaymentVerificationRequest;
import com.agrisupply.dto.RazorpayOrderResponse;
import com.agrisupply.entity.Order;
import com.agrisupply.entity.OrderStatus;
import com.agrisupply.entity.PaymentStatus;
import com.agrisupply.exception.BadRequestException;
import com.agrisupply.exception.ResourceNotFoundException;
import com.agrisupply.repository.OrderRepository;
import com.agrisupply.service.PaymentService;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@Transactional
public class PaymentServiceImpl implements PaymentService {

    @Value("${razorpay.key_id:rzp_test_placeholder}")
    private String keyId;

    @Value("${razorpay.key_secret:placeholder_secret}")
    private String keySecret;

    private final OrderRepository orderRepository;

    public PaymentServiceImpl(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @Override
    public RazorpayOrderResponse createRazorpayOrder(CreateRazorpayOrderRequest request) {
        try {
            // Amount in paise (1 INR = 100 Paise)
            int amountInPaise = request.getAmount().multiply(new BigDecimal(100)).intValue();

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", request.getCurrency() != null ? request.getCurrency() : "INR");
            orderRequest.put("receipt", request.getReceipt() != null ? request.getReceipt() : "txn_" + System.currentTimeMillis());

            String razorpayOrderId;
            if (!keyId.contains("placeholder")) {
                RazorpayClient client = new RazorpayClient(keyId, keySecret);
                com.razorpay.Order razorpayOrder = client.orders.create(orderRequest);
                razorpayOrderId = razorpayOrder.get("id");
            } else {
                // Mock order ID for local test mode
                razorpayOrderId = "order_mock_" + System.currentTimeMillis();
            }

            return new RazorpayOrderResponse(razorpayOrderId, request.getAmount(), request.getCurrency(), keyId);

        } catch (Exception e) {
            throw new BadRequestException("Failed to create Razorpay Order: " + e.getMessage());
        }
    }

    @Override
    public boolean verifyPaymentSignature(PaymentVerificationRequest request) {
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", request.getOrderId()));

        boolean isValid = false;

        try {
            if (!keySecret.contains("placeholder")) {
                JSONObject attributes = new JSONObject();
                attributes.put("razorpay_order_id", request.getRazorpayOrderId());
                attributes.put("razorpay_payment_id", request.getRazorpayPaymentId());
                attributes.put("razorpay_signature", request.getRazorpaySignature());

                isValid = Utils.verifyPaymentSignature(attributes, keySecret);
            } else {
                // Mock signature verification for test environment
                isValid = request.getRazorpaySignature() != null && !request.getRazorpaySignature().isBlank();
            }
        } catch (Exception e) {
            isValid = false;
        }

        if (isValid) {
            order.setPaymentStatus(PaymentStatus.COMPLETED);
            order.setStatus(OrderStatus.CONFIRMED);
            order.setPaymentMethod("RAZORPAY");
            orderRepository.save(order);
            return true;
        } else {
            order.setPaymentStatus(PaymentStatus.FAILED);
            orderRepository.save(order);
            throw new BadRequestException("Razorpay payment signature verification failed");
        }
    }
}
