package com.agrisupply.service.impl;

import com.agrisupply.dto.*;
import com.agrisupply.entity.*;
import com.agrisupply.exception.BadRequestException;
import com.agrisupply.exception.ResourceNotFoundException;
import com.agrisupply.repository.DeliveryAssignmentRepository;
import com.agrisupply.repository.OrderRepository;
import com.agrisupply.repository.UserRepository;
import com.agrisupply.service.DeliveryService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class DeliveryServiceImpl implements DeliveryService {

    private final DeliveryAssignmentRepository deliveryAssignmentRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public DeliveryServiceImpl(DeliveryAssignmentRepository deliveryAssignmentRepository,
                               OrderRepository orderRepository,
                               UserRepository userRepository) {
        this.deliveryAssignmentRepository = deliveryAssignmentRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
    }

    @Override
    public DeliveryAssignmentDTO assignDeliveryAgent(AssignDeliveryRequest request) {
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", request.getOrderId()));

        User deliveryAgent = userRepository.findById(request.getDeliveryAgentId())
                .orElseThrow(() -> new ResourceNotFoundException("User (Delivery Agent)", "id", request.getDeliveryAgentId()));

        if (deliveryAgent.getRole() != Role.DELIVERY_AGENT && deliveryAgent.getRole() != Role.ADMIN) {
            throw new BadRequestException("User role must be DELIVERY_AGENT to accept assignments");
        }

        // Check if delivery assignment already exists for this order
        DeliveryAssignment assignment = deliveryAssignmentRepository.findByOrderId(order.getId())
                .orElseGet(() -> {
                    DeliveryAssignment newAssignment = new DeliveryAssignment();
                    newAssignment.setOrder(order);
                    return newAssignment;
                });

        assignment.setDeliveryAgent(deliveryAgent);
        assignment.setAssignedAt(LocalDateTime.now());
        assignment.setEstimatedDeliveryDate(request.getEstimatedDeliveryDate() != null ? request.getEstimatedDeliveryDate() : LocalDate.now().plusDays(2));
        assignment.setDeliveryNotes(request.getNotes());
        assignment.setStatus(OrderStatus.SHIPPED);

        // Update order status to SHIPPED
        order.setStatus(OrderStatus.SHIPPED);
        orderRepository.save(order);

        DeliveryAssignment savedAssignment = deliveryAssignmentRepository.save(assignment);
        return mapToDTO(savedAssignment);
    }

    @Override
    public DeliveryAssignmentDTO updateDeliveryStatus(Long assignmentId, Long deliveryAgentId, UpdateDeliveryStatusRequest request) {
        DeliveryAssignment assignment = deliveryAssignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("DeliveryAssignment", "id", assignmentId));

        if (deliveryAgentId != null && !assignment.getDeliveryAgent().getId().equals(deliveryAgentId)) {
            throw new BadRequestException("Delivery assignment does not belong to specified delivery agent");
        }

        OrderStatus newStatus = request.getStatus();
        assignment.setStatus(newStatus);

        if (request.getNotes() != null) {
            assignment.setDeliveryNotes(request.getNotes());
        }

        if (request.getProofOfDelivery() != null) {
            assignment.setProofOfDelivery(request.getProofOfDelivery());
        }

        if (newStatus == OrderStatus.DELIVERED) {
            assignment.setActualDeliveryDate(LocalDateTime.now());
        }

        // Sync order status
        Order order = assignment.getOrder();
        order.setStatus(newStatus);
        if (newStatus == OrderStatus.DELIVERED) {
            order.setPaymentStatus(PaymentStatus.COMPLETED);
        }
        orderRepository.save(order);

        DeliveryAssignment updatedAssignment = deliveryAssignmentRepository.save(assignment);
        return mapToDTO(updatedAssignment);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<DeliveryAssignmentDTO> getAgentDeliveries(Long deliveryAgentId, OrderStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("assignedAt").descending());
        Page<DeliveryAssignment> assignments;

        if (status != null) {
            assignments = deliveryAssignmentRepository.findByDeliveryAgentIdAndStatus(deliveryAgentId, status, pageable);
        } else {
            assignments = deliveryAssignmentRepository.findByDeliveryAgentId(deliveryAgentId, pageable);
        }

        return assignments.map(this::mapToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public DeliveryAssignmentDTO getDeliveryByOrderId(Long orderId) {
        DeliveryAssignment assignment = deliveryAssignmentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("DeliveryAssignment", "orderId", orderId));
        return mapToDTO(assignment);
    }

    private DeliveryAssignmentDTO mapToDTO(DeliveryAssignment assignment) {
        Order order = assignment.getOrder();
        Address addr = order.getShippingAddress();
        AddressDTO addressDTO = new AddressDTO(
                addr.getId(),
                addr.getUser().getId(),
                addr.getFullName(),
                addr.getPhone(),
                addr.getStreetAddress(),
                addr.getVillageOrCity(),
                addr.getDistrict(),
                addr.getState(),
                addr.getPincode(),
                addr.getIsDefault(),
                addr.getCreatedAt()
        );

        User farmer = order.getFarmer();
        UserDTO farmerDTO = new UserDTO();
        farmerDTO.setId(farmer.getId());
        farmerDTO.setName(farmer.getName());
        farmerDTO.setEmail(farmer.getEmail());
        farmerDTO.setPhone(farmer.getPhone());
        farmerDTO.setRole(farmer.getRole());
        farmerDTO.setEnabled(farmer.isEnabled());

        List<OrderItemDTO> itemDTOs = order.getItems().stream()
                .map(item -> new OrderItemDTO(
                        item.getId(),
                        item.getProduct().getId(),
                        item.getProductName(),
                        item.getProduct().getImageUrl(),
                        item.getProduct().getUnit(),
                        item.getSeller().getId(),
                        item.getSeller().getName(),
                        item.getPrice(),
                        item.getQuantity(),
                        item.getSubtotal()
                ))
                .collect(Collectors.toList());

        OrderDTO orderDTO = new OrderDTO(
                order.getId(),
                order.getOrderNumber(),
                farmerDTO,
                addressDTO,
                itemDTOs,
                order.getTotalAmount(),
                order.getStatus(),
                order.getPaymentStatus(),
                order.getPaymentMethod(),
                order.getDeliveryNotes(),
                order.getCreatedAt(),
                order.getUpdatedAt()
        );

        User agent = assignment.getDeliveryAgent();
        UserDTO agentDTO = new UserDTO();
        agentDTO.setId(agent.getId());
        agentDTO.setName(agent.getName());
        agentDTO.setEmail(agent.getEmail());
        agentDTO.setPhone(agent.getPhone());
        agentDTO.setRole(agent.getRole());
        agentDTO.setEnabled(agent.isEnabled());

        return new DeliveryAssignmentDTO(
                assignment.getId(),
                orderDTO,
                agentDTO,
                assignment.getAssignedAt(),
                assignment.getEstimatedDeliveryDate(),
                assignment.getActualDeliveryDate(),
                assignment.getDeliveryNotes(),
                assignment.getProofOfDelivery(),
                assignment.getStatus(),
                assignment.getCreatedAt(),
                assignment.getUpdatedAt()
        );
    }
}
