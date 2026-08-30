package com.agrisupply.service.impl;

import com.agrisupply.service.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class NotificationServiceImpl implements NotificationService {

    private static final Logger logger = LoggerFactory.getLogger(NotificationServiceImpl.class);

    @Override
    public void sendOrderConfirmationSMS(String phone, String orderNumber, String totalAmount) {
        String msg = String.format("🌱 AgriSupply: Dear Farmer, your Order #%s for ₹%s has been CONFIRMED. Thank you!", orderNumber, totalAmount);
        logger.info("[SMS ALERT Sent to {}]: {}", phone, msg);
    }

    @Override
    public void sendDeliveryStatusWhatsApp(String phone, String orderNumber, String status, String agentName) {
        String msg = String.format("🚚 AgriSupply WhatsApp: Order #%s status is now '%s'. Assigned Delivery Agent: %s.", orderNumber, status, agentName);
        logger.info("[WhatsApp ALERT Sent to {}]: {}", phone, msg);
    }

    @Override
    public void sendProofOfDeliveryOTP(String phone, String orderNumber, String otp) {
        String msg = String.format("🔑 AgriSupply: Your Proof of Delivery OTP for Order #%s is %s. Share with agent upon delivery.", orderNumber, otp);
        logger.info("[OTP SMS Sent to {}]: {}", phone, msg);
    }
}
