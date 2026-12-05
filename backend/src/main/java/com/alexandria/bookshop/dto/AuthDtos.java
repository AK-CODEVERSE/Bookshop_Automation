package com.alexandria.bookshop.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.util.List;

public class AuthDtos {

    public static class LoginRequest {
        @NotBlank(message = "Email is required")
        @Email(message = "Valid email is required")
        private String email;

        private String password;
        private String expectedRole;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getExpectedRole() { return expectedRole; }
        public void setExpectedRole(String expectedRole) { this.expectedRole = expectedRole; }
    }

    public static class SignupRequest {
        @NotBlank(message = "Name is required")
        private String name;

        @NotBlank(message = "Email is required")
        @Email(message = "Valid email is required")
        private String email;

        @NotBlank(message = "Password is required")
        private String password;

        private String phone;
        private String address;
        private String city;
        private String zipCode;
        private String role = "customer";
        private String vendorCompany;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public String getZipCode() { return zipCode; }
        public void setZipCode(String zipCode) { this.zipCode = zipCode; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
        public String getVendorCompany() { return vendorCompany; }
        public void setVendorCompany(String vendorCompany) { this.vendorCompany = vendorCompany; }
    }

    public static class DemoLoginRequest {
        @NotBlank(message = "Role is required")
        private String role;

        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
    }

    public static class AuthResponse {
        private String token;
        private String tokenType = "Bearer";
        private UserProfileDto user;

        public AuthResponse() {}
        public AuthResponse(String token, UserProfileDto user) {
            this.token = token;
            this.user = user;
        }

        public String getToken() { return token; }
        public void setToken(String token) { this.token = token; }
        public String getTokenType() { return tokenType; }
        public void setTokenType(String tokenType) { this.tokenType = tokenType; }
        public UserProfileDto getUser() { return user; }
        public void setUser(UserProfileDto user) { this.user = user; }
    }

    public static class UserProfileDto {
        private String id;
        private String name;
        private String email;
        private String role; // 'customer' | 'shopkeeper' | 'vendor' | 'manager'
        private String authorityRole; // 'ROLE_CUSTOMER' | 'ROLE_CASHIER' | 'ROLE_VENDOR' | 'ROLE_ADMIN'
        private String avatar;
        private String phone;
        private String address;
        private String city;
        private String zipCode;
        private String bio;
        private List<String> favoriteGenres;
        private Integer readingGoal;
        private double membershipCredits;
        private String vendorCompany;
        private String staffTitle;
        private String joinedDate;
        private String operationalSummary;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
        public String getAuthorityRole() { return authorityRole; }
        public void setAuthorityRole(String authorityRole) { this.authorityRole = authorityRole; }
        public String getAvatar() { return avatar; }
        public void setAvatar(String avatar) { this.avatar = avatar; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public String getZipCode() { return zipCode; }
        public void setZipCode(String zipCode) { this.zipCode = zipCode; }
        public String getBio() { return bio; }
        public void setBio(String bio) { this.bio = bio; }
        public List<String> getFavoriteGenres() { return favoriteGenres; }
        public void setFavoriteGenres(List<String> favoriteGenres) { this.favoriteGenres = favoriteGenres; }
        public Integer getReadingGoal() { return readingGoal; }
        public void setReadingGoal(Integer readingGoal) { this.readingGoal = readingGoal; }
        public double getMembershipCredits() { return membershipCredits; }
        public void setMembershipCredits(double membershipCredits) { this.membershipCredits = membershipCredits; }
        public String getVendorCompany() { return vendorCompany; }
        public void setVendorCompany(String vendorCompany) { this.vendorCompany = vendorCompany; }
        public String getStaffTitle() { return staffTitle; }
        public void setStaffTitle(String staffTitle) { this.staffTitle = staffTitle; }
        public String getJoinedDate() { return joinedDate; }
        public void setJoinedDate(String joinedDate) { this.joinedDate = joinedDate; }
        public String getOperationalSummary() { return operationalSummary; }
        public void setOperationalSummary(String operationalSummary) { this.operationalSummary = operationalSummary; }
    }
}
