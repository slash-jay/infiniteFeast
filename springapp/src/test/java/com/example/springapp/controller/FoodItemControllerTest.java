package com.example.springapp.controller;

import com.example.springapp.config.JwtUtil;
import com.example.springapp.dto.FoodItemDTO;
import com.example.springapp.service.FoodItemService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class FoodItemControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private FoodItemService foodItemService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private ObjectMapper objectMapper;

    private String getAdminToken() {
        return "Bearer " + jwtUtil.generateToken("admin", "ADMIN");
    }

    private String getUserToken() {
        return "Bearer " + jwtUtil.generateToken("user", "USER");
    }

    @Test
    void should_ReturnAvailableFoodItems_When_Authenticated() throws Exception {
        List<FoodItemDTO> items = Arrays.asList(
                FoodItemDTO.builder().id(1L).name("Burger").price(9.99).available(true).build(),
                FoodItemDTO.builder().id(2L).name("Pizza").price(12.99).available(true).build()
        );

        when(foodItemService.getAvailableFoodItems()).thenReturn(items);

        mockMvc.perform(get("/api/fooditems")
                        .header("Authorization", getUserToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].name").value("Burger"))
                .andExpect(jsonPath("$[1].name").value("Pizza"));
    }

    @Test
    void should_ReturnAllFoodItems_When_Admin() throws Exception {
        List<FoodItemDTO> items = Arrays.asList(
                FoodItemDTO.builder().id(1L).name("Burger").price(9.99).available(true).build(),
                FoodItemDTO.builder().id(2L).name("Pasta").price(11.0).available(false).build()
        );

        when(foodItemService.getAllFoodItems()).thenReturn(items);

        mockMvc.perform(get("/api/fooditems/all")
                        .header("Authorization", getAdminToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
    }

    @Test
    void should_CreateFoodItem_When_Admin() throws Exception {
        FoodItemDTO input = FoodItemDTO.builder().name("Salad").price(7.50).category("Healthy").available(true).build();
        FoodItemDTO created = FoodItemDTO.builder().id(3L).name("Salad").price(7.50).category("Healthy").available(true).build();

        when(foodItemService.createFoodItem(any(FoodItemDTO.class))).thenReturn(created);

        mockMvc.perform(post("/api/fooditems")
                        .header("Authorization", getAdminToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(3))
                .andExpect(jsonPath("$.name").value("Salad"));
    }

    @Test
    void should_DenyCreate_When_UserRole() throws Exception {
        FoodItemDTO input = FoodItemDTO.builder().name("Salad").price(7.50).build();

        mockMvc.perform(post("/api/fooditems")
                        .header("Authorization", getUserToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isForbidden());
    }

    @Test
    void should_DeleteFoodItem_When_Admin() throws Exception {
        doNothing().when(foodItemService).deleteFoodItem(1L);

        mockMvc.perform(delete("/api/fooditems/1")
                        .header("Authorization", getAdminToken()))
                .andExpect(status().isNoContent());

        verify(foodItemService, times(1)).deleteFoodItem(1L);
    }

    @Test
    void should_UpdateFoodItem_When_Admin() throws Exception {
        FoodItemDTO input = FoodItemDTO.builder().name("Updated Burger").price(10.99).available(true).build();
        FoodItemDTO updated = FoodItemDTO.builder().id(1L).name("Updated Burger").price(10.99).available(true).build();

        when(foodItemService.updateFoodItem(eq(1L), any(FoodItemDTO.class))).thenReturn(updated);

        mockMvc.perform(put("/api/fooditems/1")
                        .header("Authorization", getAdminToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Updated Burger"))
                .andExpect(jsonPath("$.price").value(10.99));
    }
}
