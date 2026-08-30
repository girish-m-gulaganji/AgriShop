package com.agrisupply.service;

import com.agrisupply.dto.CreateProductRequest;
import com.agrisupply.dto.ProductDTO;
import com.agrisupply.dto.UpdateProductRequest;
import org.springframework.data.domain.Page;

public interface ProductService {
    ProductDTO createProduct(CreateProductRequest request, Long sellerId);

    Page<ProductDTO> getAllProducts(int page, int size, Long categoryId, String search, String sortBy, String sortDir);

    ProductDTO getProductById(Long id);

    Page<ProductDTO> getProductsBySeller(Long sellerId, int page, int size);

    ProductDTO updateProduct(Long id, UpdateProductRequest request);

    void deleteProduct(Long id);

    ProductDTO updateStock(Long id, Integer quantity);
}
