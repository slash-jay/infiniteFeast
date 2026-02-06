package com.example.springapp.service;

import com.example.springapp.dto.FoodItemDTO;
import com.example.springapp.exception.ResourceNotFoundException;
import com.example.springapp.model.FoodItem;
import com.example.springapp.repository.FoodItemRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FoodItemService {

    private static final Logger log = LoggerFactory.getLogger(FoodItemService.class);

    private final FoodItemRepository foodItemRepository;

    public List<FoodItemDTO> getAllFoodItems() {
        log.debug("Fetching all food items from database");
        List<FoodItemDTO> items = foodItemRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
        log.debug("Found {} total food items", items.size());
        return items;
    }

    public List<FoodItemDTO> getAvailableFoodItems() {
        log.debug("Fetching available food items from database");
        List<FoodItemDTO> items = foodItemRepository.findByAvailableTrue().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
        log.debug("Found {} available food items", items.size());
        return items;
    }

    public FoodItemDTO getFoodItemById(Long id) {
        log.debug("Looking up food item with id: {}", id);
        FoodItem foodItem = foodItemRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn("Food item not found with id: {}", id);
                    return new ResourceNotFoundException("Food item not found with id: " + id);
                });
        return toDTO(foodItem);
    }

    public FoodItemDTO createFoodItem(FoodItemDTO dto) {
        log.info("Creating food item: name={}, price={}, category={}", dto.getName(), dto.getPrice(), dto.getCategory());
        FoodItem foodItem = FoodItem.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .price(dto.getPrice())
                .category(dto.getCategory())
                .imageUrl(dto.getImageUrl())
                .available(dto.getAvailable() != null ? dto.getAvailable() : true)
                .build();
        return toDTO(foodItemRepository.save(foodItem));
    }

    public FoodItemDTO updateFoodItem(Long id, FoodItemDTO dto) {
        log.info("Updating food item id: {}, new name: {}", id, dto.getName());
        FoodItem foodItem = foodItemRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn("Update failed - food item not found with id: {}", id);
                    return new ResourceNotFoundException("Food item not found with id: " + id);
                });

        foodItem.setName(dto.getName());
        foodItem.setDescription(dto.getDescription());
        foodItem.setPrice(dto.getPrice());
        foodItem.setCategory(dto.getCategory());
        foodItem.setImageUrl(dto.getImageUrl());
        if (dto.getAvailable() != null) {
            foodItem.setAvailable(dto.getAvailable());
        }

        return toDTO(foodItemRepository.save(foodItem));
    }

    public void deleteFoodItem(Long id) {
        log.warn("Attempting to delete food item with id: {}", id);
        if (!foodItemRepository.existsById(id)) {
            log.error("Delete failed - food item not found with id: {}", id);
            throw new ResourceNotFoundException("Food item not found with id: " + id);
        }
        foodItemRepository.deleteById(id);
        log.info("Food item deleted successfully, id: {}", id);
    }

    private FoodItemDTO toDTO(FoodItem item) {
        return FoodItemDTO.builder()
                .id(item.getId())
                .name(item.getName())
                .description(item.getDescription())
                .price(item.getPrice())
                .category(item.getCategory())
                .imageUrl(item.getImageUrl())
                .available(item.getAvailable())
                .build();
    }
}
