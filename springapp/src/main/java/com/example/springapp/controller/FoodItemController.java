package com.example.springapp.controller;

import com.example.springapp.dto.FoodItemDTO;
import com.example.springapp.service.FoodItemService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/fooditems")
@RequiredArgsConstructor
@Tag(name = "Food Items", description = "CRUD operations for food items")
public class FoodItemController {

    private static final Logger log = LoggerFactory.getLogger(FoodItemController.class);

    private final FoodItemService foodItemService;

    @GetMapping
    @Operation(summary = "Get available food items",
            description = "Returns all available food items for browsing")
    public ResponseEntity<List<FoodItemDTO>> getAvailableFoodItems() {
        log.info("Fetching available food items");
        List<FoodItemDTO> items = foodItemService.getAvailableFoodItems();
        log.debug("Returned {} available food items", items.size());
        return ResponseEntity.ok(items);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get all food items (Admin)",
            description = "Returns all food items including unavailable ones")
    public ResponseEntity<List<FoodItemDTO>> getAllFoodItems() {
        log.info("Admin fetching all food items");
        List<FoodItemDTO> items = foodItemService.getAllFoodItems();
        log.debug("Returned {} total food items", items.size());
        return ResponseEntity.ok(items);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get food item by ID")
    public ResponseEntity<FoodItemDTO> getFoodItemById(@PathVariable Long id) {
        log.info("Fetching food item with id: {}", id);
        return ResponseEntity.ok(foodItemService.getFoodItemById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Add a new food item (Admin only)")
    public ResponseEntity<FoodItemDTO> createFoodItem(@Valid @RequestBody FoodItemDTO foodItemDTO) {
        log.info("Creating new food item: {}", foodItemDTO.getName());
        FoodItemDTO created = foodItemService.createFoodItem(foodItemDTO);
        log.info("Food item created with id: {}", created.getId());
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update a food item (Admin only)")
    public ResponseEntity<FoodItemDTO> updateFoodItem(@PathVariable Long id,
                                                       @Valid @RequestBody FoodItemDTO foodItemDTO) {
        log.info("Updating food item id: {}, name: {}", id, foodItemDTO.getName());
        return ResponseEntity.ok(foodItemService.updateFoodItem(id, foodItemDTO));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a food item (Admin only)")
    public ResponseEntity<Void> deleteFoodItem(@PathVariable Long id) {
        log.warn("Deleting food item with id: {}", id);
        foodItemService.deleteFoodItem(id);
        return ResponseEntity.noContent().build();
    }
}
