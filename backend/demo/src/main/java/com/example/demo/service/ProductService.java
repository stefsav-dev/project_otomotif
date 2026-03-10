package com.example.demo.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.exception.ProductNotFoundException;
import com.example.demo.models.Product;
import com.example.demo.repository.ProductRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProductService {
    private final ProductRepository repository;

    public List<Product> getAllProducts(){
        return repository.findAll();
    }

    public List<Product> searchProduct(String brand, String type){
        boolean hasBrand = brand != null && !brand.isBlank();
        boolean hasType = type != null && !type.isBlank();

        if (hasBrand && hasType) {
            return repository.findByBrandContainingIgnoreCaseAndTypeContainingIgnoreCase(brand, type);
        }
        if (hasBrand) {
            return repository.findByBrandContainingIgnoreCase(brand);
        }
        if (hasType) {
            return repository.findByTypeContainingIgnoreCase(type);
        }
        return repository.findAll();
    }

    public Product createProduct(Product product){
        return repository.save(product);
    }

    public Product updateProduct(Long id, Product product){

        Product p = repository.findById(id).orElseThrow(() -> new ProductNotFoundException(id));

        p.setBrand(product.getBrand());
        p.setType(product.getType());
        p.setStock(product.getStock());
        p.setPrice(product.getPrice());
        p.setDescription(product.getDescription());

        return repository.save(p);
    }

    public void deleteProduct(Long id){
        if (!repository.existsById(id)) {
            throw new ProductNotFoundException(id);
        }
        repository.deleteById(id);
    }
}
