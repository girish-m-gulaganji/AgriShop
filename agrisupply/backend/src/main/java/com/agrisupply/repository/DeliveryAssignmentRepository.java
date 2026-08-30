package com.agrisupply.repository;

import com.agrisupply.entity.DeliveryAssignment;
import com.agrisupply.entity.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DeliveryAssignmentRepository extends JpaRepository<DeliveryAssignment, Long> {
    Optional<DeliveryAssignment> findByOrderId(Long orderId);

    Page<DeliveryAssignment> findByDeliveryAgentId(Long deliveryAgentId, Pageable pageable);

    Page<DeliveryAssignment> findByDeliveryAgentIdAndStatus(Long deliveryAgentId, OrderStatus status, Pageable pageable);
}
