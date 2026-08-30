package com.agrisupply.dto;

import com.agrisupply.entity.OrderStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class DeliveryAssignmentDTO {

    private Long id;
    private OrderDTO order;
    private UserDTO deliveryAgent;
    private LocalDateTime assignedAt;
    private LocalDate estimatedDeliveryDate;
    private LocalDateTime actualDeliveryDate;
    private String deliveryNotes;
    private String proofOfDelivery;
    private OrderStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public DeliveryAssignmentDTO() {
    }

    public DeliveryAssignmentDTO(Long id, OrderDTO order, UserDTO deliveryAgent, LocalDateTime assignedAt, LocalDate estimatedDeliveryDate, LocalDateTime actualDeliveryDate, String deliveryNotes, String proofOfDelivery, OrderStatus status, LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.id = id;
        this.order = order;
        this.deliveryAgent = deliveryAgent;
        this.assignedAt = assignedAt;
        this.estimatedDeliveryDate = estimatedDeliveryDate;
        this.actualDeliveryDate = actualDeliveryDate;
        this.deliveryNotes = deliveryNotes;
        this.proofOfDelivery = proofOfDelivery;
        this.status = status;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public OrderDTO getOrder() {
        return order;
    }

    public void setOrder(OrderDTO order) {
        this.order = order;
    }

    public UserDTO getDeliveryAgent() {
        return deliveryAgent;
    }

    public void setDeliveryAgent(UserDTO deliveryAgent) {
        this.deliveryAgent = deliveryAgent;
    }

    public LocalDateTime getAssignedAt() {
        return assignedAt;
    }

    public void setAssignedAt(LocalDateTime assignedAt) {
        this.assignedAt = assignedAt;
    }

    public LocalDate getEstimatedDeliveryDate() {
        return estimatedDeliveryDate;
    }

    public void setEstimatedDeliveryDate(LocalDate estimatedDeliveryDate) {
        this.estimatedDeliveryDate = estimatedDeliveryDate;
    }

    public LocalDateTime getActualDeliveryDate() {
        return actualDeliveryDate;
    }

    public void setActualDeliveryDate(LocalDateTime actualDeliveryDate) {
        this.actualDeliveryDate = actualDeliveryDate;
    }

    public String getDeliveryNotes() {
        return deliveryNotes;
    }

    public void setDeliveryNotes(String deliveryNotes) {
        this.deliveryNotes = deliveryNotes;
    }

    public String getProofOfDelivery() {
        return proofOfDelivery;
    }

    public void setProofOfDelivery(String proofOfDelivery) {
        this.proofOfDelivery = proofOfDelivery;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public void setStatus(OrderStatus status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
