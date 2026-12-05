package com.alexandria.bookshop.security;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

public class BookshopUserDetails implements UserDetails {

    private final String id;
    private final String name;
    private final String email;
    private final String passwordHash;
    private final String authorityRole; // e.g., ROLE_ADMIN, ROLE_CASHIER, ROLE_VENDOR, ROLE_CUSTOMER
    private final String frontendRole;  // manager, shopkeeper, vendor, customer
    private final boolean active;

    public BookshopUserDetails(String id, String name, String email, String passwordHash,
                               String authorityRole, String frontendRole, boolean active) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.passwordHash = passwordHash;
        this.authorityRole = authorityRole;
        this.frontendRole = frontendRole;
        this.active = active;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getAuthorityRole() { return authorityRole; }
    public String getFrontendRole() { return frontendRole; }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority(authorityRole));
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() { return true; }

    @Override
    public boolean isAccountNonLocked() { return active; }

    @Override
    public boolean isCredentialsNonExpired() { return true; }

    @Override
    public boolean isEnabled() { return active; }
}
