package com.agrisupply.service.impl;

import com.agrisupply.dto.CategoryDTO;
import com.agrisupply.dto.CreateProductRequest;
import com.agrisupply.dto.ProductDTO;
import com.agrisupply.dto.UpdateProductRequest;
import com.agrisupply.dto.UserDTO;
import com.agrisupply.entity.Category;
import com.agrisupply.entity.Product;
import com.agrisupply.entity.User;
import com.agrisupply.exception.BadRequestException;
import com.agrisupply.exception.ResourceNotFoundException;
import com.agrisupply.repository.CategoryRepository;
import com.agrisupply.repository.ProductRepository;
import com.agrisupply.repository.UserRepository;
import com.agrisupply.service.ProductService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@Transactional
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public ProductServiceImpl(ProductRepository productRepository,
                              CategoryRepository categoryRepository,
                              UserRepository userRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    @Override
    public ProductDTO createProduct(CreateProductRequest request, Long sellerId) {
        // Resolve Seller ID (either from parameter or request body)
        Long targetSellerId = sellerId != null ? sellerId : request.getSellerId();
        if (targetSellerId == null) {
            throw new BadRequestException("Seller ID is required to create a product");
        }

        User seller = userRepository.findById(targetSellerId)
                .orElseThrow(() -> new ResourceNotFoundException("User (Seller)", "id", targetSellerId));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId()));

        // Generate SKU if not provided
        String sku = request.getSku();
        if (sku == null || sku.trim().isEmpty()) {
            sku = "SKU-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        } else if (productRepository.existsBySku(sku)) {
            throw new BadRequestException("Product SKU already exists: " + sku);
        }

        Product product = new Product();
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setStockQuantity(request.getStockQuantity());
        product.setSku(sku);
        product.setImageUrl(request.getImageUrl());
        product.setUnit(request.getUnit() != null ? request.getUnit() : "unit");
        product.setCategory(category);
        product.setSeller(seller);
        product.setActive(true);

        Product savedProduct = productRepository.save(product);
        return mapToDTO(savedProduct);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductDTO> getAllProducts(int page, int size, Long categoryId, String search, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase(Sort.Direction.ASC.name())
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Product> products;

        boolean hasCategory = categoryId != null;
        boolean hasSearch = search != null && !search.trim().isEmpty();

        if (hasCategory && hasSearch) {
            products = productRepository.findByCategoryIdAndNameContainingIgnoreCaseAndActiveTrue(categoryId, search, pageable);
        } else if (hasCategory) {
            products = productRepository.findByCategoryIdAndActiveTrue(categoryId, pageable);
        } else if (hasSearch) {
            products = productRepository.findByNameContainingIgnoreCaseAndActiveTrue(search, pageable);
        } else {
            products = productRepository.findByActiveTrue(pageable);
        }

        return products.map(this::mapToDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductDTO getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id));
        return mapToDTO(product);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductDTO> getProductsBySeller(Long sellerId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Product> products = productRepository.findBySellerId(sellerId, pageable);
        return products.map(this::mapToDTO);
    }

    @Override
    public ProductDTO updateProduct(Long id, UpdateProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id));

        if (request.getName() != null && !request.getName().trim().isEmpty()) {
            product.setName(request.getName());
        }

        if (request.getDescription() != null) {
            product.setDescription(request.getDescription());
        }

        if (request.getPrice() != null) {
            product.setPrice(request.getPrice());
        }

        if (request.getStockQuantity() != null) {
            product.setStockQuantity(request.getStockQuantity());
        }

        if (request.getImageUrl() != null) {
            product.setImageUrl(request.getImageUrl());
        }

        if (request.getUnit() != null) {
            product.setUnit(request.getUnit());
        }

        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId()));
            product.setCategory(category);
        }

        if (request.getActive() != null) {
            product.setActive(request.getActive());
        }

        Product updatedProduct = productRepository.save(product);
        return mapToDTO(updatedProduct);
    }

    @Override
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id));
        productRepository.delete(product);
    }

    @Override
    public ProductDTO updateStock(Long id, Integer quantity) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", id));

        if (quantity < 0) {
            throw new BadRequestException("Stock quantity cannot be negative: " + quantity);
        }

        product.setStockQuantity(quantity);
        Product updatedProduct = productRepository.save(product);
        return mapToDTO(updatedProduct);
    }

    private ProductDTO mapToDTO(Product product) {
        CategoryDTO categoryDTO = new CategoryDTO(
                product.getCategory().getId(),
                product.getCategory().getName(),
                product.getCategory().getDescription(),
                product.getCategory().getIconUrl(),
                product.getCategory().getCreatedAt()
        );

        User seller = product.getSeller();
        UserDTO sellerDTO = new UserDTO();
        sellerDTO.setId(seller.getId());
        sellerDTO.setName(seller.getName());
        sellerDTO.setEmail(seller.getEmail());
        sellerDTO.setPhone(seller.getPhone());
        sellerDTO.setRole(seller.getRole());
        sellerDTO.setEnabled(seller.isEnabled());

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
}
