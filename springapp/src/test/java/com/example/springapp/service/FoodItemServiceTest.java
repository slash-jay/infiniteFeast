package com.example.springapp.service;

import com.example.springapp.dto.FoodItemDTO;
import com.example.springapp.exception.ResourceNotFoundException;
import com.example.springapp.model.FoodItem;
import com.example.springapp.repository.FoodItemRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FoodItemServiceTest {

    @Mock
    private FoodItemRepository foodItemRepository;

    @InjectMocks
    private FoodItemService foodItemService;

    private FoodItem buildFoodItem(Long id, String name, Double price, Boolean available) {
        return FoodItem.builder()
                .id(id).name(name).price(price)
                .description("Test desc").category("Test").available(available)
                .build();
    }

    @Test
    void should_ReturnAllFoodItems() {
        when(foodItemRepository.findAll()).thenReturn(Arrays.asList(
                buildFoodItem(1L, "Burger", 9.99, true),
                buildFoodItem(2L, "Pasta", 11.0, false)
        ));

        List<FoodItemDTO> result = foodItemService.getAllFoodItems();

        assertEquals(2, result.size());
        assertEquals("Burger", result.get(0).getName());
        assertEquals("Pasta", result.get(1).getName());
    }

    @Test
    void should_ReturnOnlyAvailableItems() {
        when(foodItemRepository.findByAvailableTrue()).thenReturn(Arrays.asList(
                buildFoodItem(1L, "Burger", 9.99, true)
        ));

        List<FoodItemDTO> result = foodItemService.getAvailableFoodItems();

        assertEquals(1, result.size());
        assertTrue(result.get(0).getAvailable());
    }

    @Test
    void should_ReturnFoodItemById_When_Exists() {
        FoodItem item = buildFoodItem(1L, "Burger", 9.99, true);
        when(foodItemRepository.findById(1L)).thenReturn(Optional.of(item));

        FoodItemDTO result = foodItemService.getFoodItemById(1L);

        assertEquals("Burger", result.getName());
        assertEquals(9.99, result.getPrice());
    }

    @Test
    void should_ThrowException_When_FoodItemNotFound() {
        when(foodItemRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> foodItemService.getFoodItemById(99L));
    }

    @Test
    void should_CreateFoodItem_Successfully() {
        FoodItemDTO dto = FoodItemDTO.builder()
                .name("Salad").price(7.50).category("Healthy").available(true).build();
        FoodItem saved = buildFoodItem(3L, "Salad", 7.50, true);

        when(foodItemRepository.save(any(FoodItem.class))).thenReturn(saved);

        FoodItemDTO result = foodItemService.createFoodItem(dto);

        assertEquals(3L, result.getId());
        assertEquals("Salad", result.getName());
        verify(foodItemRepository, times(1)).save(any(FoodItem.class));
    }

    @Test
    void should_UpdateFoodItem_When_Exists() {
        FoodItem existing = buildFoodItem(1L, "Burger", 9.99, true);
        FoodItemDTO updateDto = FoodItemDTO.builder()
                .name("Deluxe Burger").price(14.99).category("Premium").available(true).build();
        FoodItem updated = buildFoodItem(1L, "Deluxe Burger", 14.99, true);

        when(foodItemRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(foodItemRepository.save(any(FoodItem.class))).thenReturn(updated);

        FoodItemDTO result = foodItemService.updateFoodItem(1L, updateDto);

        assertEquals("Deluxe Burger", result.getName());
        assertEquals(14.99, result.getPrice());
    }

    @Test
    void should_DeleteFoodItem_When_Exists() {
        when(foodItemRepository.existsById(1L)).thenReturn(true);

        foodItemService.deleteFoodItem(1L);

        verify(foodItemRepository, times(1)).deleteById(1L);
    }

    @Test
    void should_ThrowException_When_DeletingNonExistentItem() {
        when(foodItemRepository.existsById(99L)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class,
                () -> foodItemService.deleteFoodItem(99L));
    }
}
