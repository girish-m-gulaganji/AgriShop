package com.agrisupply.service;

public interface NotificationService {
    void sendOrderConfirmationSMS(String phone, String orderNumber, String totalAmount);

    void sendDeliveryStatusWhatsApp(String phone, String orderNumber, String status, String agentName);

    void sendProofOfDeliveryOTP(String phone, String orderNumber, String otp);
}
