package com.agrisupply.service;

import com.agrisupply.dto.AssignDeliveryRequest;
import com.agrisupply.dto.DeliveryAssignmentDTO;
import com.agrisupply.dto.UpdateDeliveryStatusRequest;
import com.agrisupply.entity.OrderStatus;
import org.springframework.data.domain.Page;

public interface DeliveryService {
    DeliveryAssignmentDTO assignDeliveryAgent(AssignDeliveryRequest request);

    DeliveryAssignmentDTO updateDeliveryStatus(Long assignmentId, Long deliveryAgentId, UpdateDeliveryStatusRequest request);

    Page<DeliveryAssignmentDTO> getAgentDeliveries(Long deliveryAgentId, OrderStatus status, int page, int size);

    DeliveryAssignmentDTO getDeliveryByOrderId(Long orderId);
}
