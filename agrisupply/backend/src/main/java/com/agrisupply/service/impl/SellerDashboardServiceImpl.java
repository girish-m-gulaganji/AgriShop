package com.agrisupply.service.impl;

import com.agrisupply.dto.*;
import com.agrisupply.entity.OrderItem;
import com.agrisupply.entity.Product;
import com.agrisupply.entity.User;
import com.agrisupply.exception.ResourceNotFoundException;
import com.agrisupply.repository.OrderItemRepository;
import com.agrisupply.repository.ProductRepository;
import com.agrisupply.repository.UserRepository;
import com.agrisupply.service.SellerDashboardService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class SellerDashboardServiceImpl implements SellerDashboardService {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderItemRepository orderItemRepository;

    public SellerDashboardServiceImpl(UserRepository userRepository,
                                      ProductRepository productRepository,
                                      OrderItemRepository orderItemRepository) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.orderItemRepository = orderItemRepository;
    }

    @Override
    public SellerDashboardDTO getSellerDashboard(Long sellerId) {
        User seller = userRepository.findById(sellerId)
                .orElseThrow(() -> new ResourceNotFoundException("User (Seller)", "id", sellerId));

        List<Product> products = productRepository.findBySellerId(sellerId);
        List<ProductDTO> productDTOs = products.stream()
                .map(this::mapProductToDTO)
                .collect(Collectors.toList());

        List<OrderItem> orderItems = orderItemRepository.findBySellerId(sellerId);
        List<OrderItemDTO> fulfillmentDTOs = orderItems.stream()
                .map(this::mapOrderItemToDTO)
                .collect(Collectors.toList());

        BigDecimal totalEarnings = orderItems.stream()
                .map(OrderItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        int lowStockCount = (int) products.stream()
                .filter(p -> p.getStockQuantity() <= 10)
                .count();

        return new SellerDashboardDTO(
                seller.getId(),
                seller.getName(),
                products.size(),
                orderItems.size(),
                totalEarnings,
                lowStockCount,
                productDTOs,
                fulfillmentDTOs
        );
    }

    @Override
    public List<ProductDTO> getLowStockAlerts(Long sellerId, int threshold) {
        List<Product> products = productRepository.findBySellerId(sellerId);
        return products.stream()
                .filter(p -> p.getStockQuantity() <= threshold)
                .map(this::mapProductToDTO)
                .collect(Collectors.toList());
    }

    private ProductDTO mapProductToDTO(Product product) {
        CategoryDTO categoryDTO = new CategoryDTO(
                product.getCategory().getId(),
                product.getCategory().getName(),
                product.getCategory().getDescription(),
                product.getCategory().getIconUrl(),
                product.getCategory().getCreatedAt()
        );

        UserDTO sellerDTO = new UserDTO();
        sellerDTO.setId(product.getSeller().getId());
        sellerDTO.setName(product.getSeller().getName());
        sellerDTO.setEmail(product.getSeller().getEmail());

        return new ProductDTO(
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getPrice(),
                product.getStockQuantity(),
                product.getSku(),
                product.getImageUrl(),
                product.getUnit(),
                categoryDTO,
                sellerDTO,
                product.getRating(),
                product.getReviewCount(),
                product.isActive(),
                product.getCreatedAt(),
                product.getUpdatedAt()
        );
    }

    private OrderItemDTO mapOrderItemToDTO(OrderItem item) {
        return new OrderItemDTO(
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
        );
    }
}
