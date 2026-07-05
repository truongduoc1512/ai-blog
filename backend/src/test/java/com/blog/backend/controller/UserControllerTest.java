package com.blog.backend.controller;

import com.blog.backend.dto.UserRequest;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

public class UserControllerTest {

    private static Validator validator;

    @BeforeAll
    public static void setUpValidator() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @Test
    public void whenEmailIsInvalid_thenValidationFails() {
        UserRequest request = new UserRequest();
        request.setUsername("testuser");
        request.setEmail("invalidemail.com"); // No @ and domain
        request.setPassword("password123");
        request.setFullName("Test User");

        Set<ConstraintViolation<UserRequest>> violations = validator.validate(request);
        
        assertEquals(1, violations.size());
        ConstraintViolation<UserRequest> violation = violations.iterator().next();
        assertEquals("email", violation.getPropertyPath().toString());
        assertEquals("Email không đúng định dạng", violation.getMessage());
    }

    @Test
    public void whenPasswordIsTooShort_thenValidationFails() {
        UserRequest request = new UserRequest();
        request.setUsername("testuser");
        request.setEmail("test@example.com");
        request.setPassword("123"); // Short password (3 chars)
        request.setFullName("Test User");

        Set<ConstraintViolation<UserRequest>> violations = validator.validate(request);

        assertEquals(1, violations.size());
        ConstraintViolation<UserRequest> violation = violations.iterator().next();
        assertEquals("password", violation.getPropertyPath().toString());
        assertEquals("Mật khẩu phải chứa ít nhất 6 ký tự", violation.getMessage());
    }

    @Test
    public void whenUsernameAndFullNameAreBlank_thenValidationFails() {
        UserRequest request = new UserRequest();
        request.setUsername(""); // Blank username
        request.setEmail("test@example.com");
        request.setPassword("password123");
        request.setFullName("   "); // Blank full name

        Set<ConstraintViolation<UserRequest>> violations = validator.validate(request);

        assertEquals(3, violations.size());
        
        boolean hasUsernameError = violations.stream()
                .anyMatch(v -> v.getPropertyPath().toString().equals("username") 
                        && v.getMessage().equals("Tên đăng nhập không được để trống"));
                        
        boolean hasFullNameError = violations.stream()
                .anyMatch(v -> v.getPropertyPath().toString().equals("fullName") 
                        && v.getMessage().equals("Họ tên không được để trống"));

        assertTrue(hasUsernameError);
        assertTrue(hasFullNameError);
    }
}
