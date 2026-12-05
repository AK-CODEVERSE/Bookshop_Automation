package com.alexandria.bookshop.service;

import com.alexandria.bookshop.dto.AuthDtos;
import com.alexandria.bookshop.entity.*;
import com.alexandria.bookshop.exception.BadRequestException;
import com.alexandria.bookshop.exception.ResourceNotFoundException;
import com.alexandria.bookshop.mapper.EntityMapper;
import com.alexandria.bookshop.repository.CustomerRepository;
import com.alexandria.bookshop.repository.EmployeeRepository;
import com.alexandria.bookshop.security.BookshopUserDetails;
import com.alexandria.bookshop.security.JwtTokenProvider;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Service
public class AuthService {

    private final CustomerRepository customerRepository;
    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final CustomerService customerService;
    private final EntityMapper mapper;
    private final Random random = new Random();

    public AuthService(CustomerRepository customerRepository,
                       EmployeeRepository employeeRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider jwtTokenProvider,
                       CustomerService customerService,
                       EntityMapper mapper) {
        this.customerRepository = customerRepository;
        this.employeeRepository = employeeRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.customerService = customerService;
        this.mapper = mapper;
    }

    @Transactional
    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest req) {
        String email = req.getEmail().trim().toLowerCase();

        var empOpt = employeeRepository.findByEmailIgnoreCase(email);
        if (empOpt.isPresent()) {
            Employee emp = empOpt.get();
            if (req.getPassword() != null && !req.getPassword().isBlank()
                    && !passwordEncoder.matches(req.getPassword(), emp.getPasswordHash())) {
                throw new BadCredentialsException("Invalid password for " + email);
            }
            BookshopUserDetails details = new BookshopUserDetails(
                    emp.getId(), emp.getName(), emp.getEmail(), emp.getPasswordHash(),
                    "ROLE_" + emp.getRoleCode(), emp.getFrontendRole(), emp.isActive()
            );
            String token = jwtTokenProvider.generateToken(details);
            return new AuthDtos.AuthResponse(token, mapper.toUserProfile(emp));
        }

        var custOpt = customerRepository.findByEmailIgnoreCase(email);
        if (custOpt.isPresent()) {
            Customer c = custOpt.get();
            if (req.getPassword() != null && !req.getPassword().isBlank()
                    && !passwordEncoder.matches(req.getPassword(), c.getPasswordHash())) {
                throw new BadCredentialsException("Invalid password for " + email);
            }
            BookshopUserDetails details = new BookshopUserDetails(
                    c.getId(), c.getName(), c.getEmail(), c.getPasswordHash(),
                    "ROLE_CUSTOMER", "customer", c.isActive()
            );
            String token = jwtTokenProvider.generateToken(details);
            return new AuthDtos.AuthResponse(token, mapper.toUserProfile(c));
        }

        throw new BadCredentialsException("No registered account found for email: " + email);
    }

    @Transactional
    public AuthDtos.AuthResponse signup(AuthDtos.SignupRequest req) {
        String email = req.getEmail().trim().toLowerCase();
        if (customerRepository.existsByEmailIgnoreCase(email) || employeeRepository.existsByEmailIgnoreCase(email)) {
            throw new BadRequestException("An account with email '" + email + "' already exists");
        }

        String role = req.getRole() != null ? req.getRole().trim().toLowerCase() : "customer";
        if ("customer".equals(role)) {
            Customer c = new Customer();
            c.setId(customerService.generateUniqueCustomerId());
            c.setName(req.getName().trim());
            c.setEmail(email);
            c.setPasswordHash(passwordEncoder.encode(req.getPassword()));
            c.setAvatar("https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80");
            c.setPhone(req.getPhone());
            c.setAddress(req.getAddress());
            c.setCity(req.getCity());
            c.setZipCode(req.getZipCode());
            c.setMembershipCredits(new BigDecimal("250.00"));
            c.setJoinedDate("Joined " + LocalDate.now().format(DateTimeFormatter.ofPattern("MMM yyyy")));
            Customer saved = customerRepository.save(c);

            BookshopUserDetails details = new BookshopUserDetails(
                    saved.getId(), saved.getName(), saved.getEmail(), saved.getPasswordHash(),
                    "ROLE_CUSTOMER", "customer", saved.isActive()
            );
            return new AuthDtos.AuthResponse(jwtTokenProvider.generateToken(details), mapper.toUserProfile(saved));
        }

        Employee emp;
        String prefix;
        switch (role) {
            case "manager", "admin" -> {
                emp = new Admin();
                prefix = "MGR-";
                emp.setStaffTitle("Store Operations Manager");
            }
            case "shopkeeper", "cashier" -> {
                emp = new Cashier();
                prefix = "STF-";
                emp.setStaffTitle("Cashier & Inventory Associate");
            }
            case "vendor" -> {
                emp = new VendorPartner();
                prefix = "VND-";
                emp.setVendorCompany(req.getVendorCompany() != null && !req.getVendorCompany().isBlank()
                        ? req.getVendorCompany() : "Independent Literary Distributor");
            }
            default -> throw new BadRequestException("Unsupported account role: " + role);
        }

        emp.setId(prefix + (100 + random.nextInt(899)));
        emp.setName(req.getName().trim());
        emp.setEmail(email);
        emp.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        emp.setPhone(req.getPhone());
        emp.setAvatar("https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80");
        emp.setJoinedDate("Staff since " + LocalDate.now().getYear());
        Employee saved = employeeRepository.save(emp);

        BookshopUserDetails details = new BookshopUserDetails(
                saved.getId(), saved.getName(), saved.getEmail(), saved.getPasswordHash(),
                "ROLE_" + saved.getRoleCode(), saved.getFrontendRole(), saved.isActive()
        );
        return new AuthDtos.AuthResponse(jwtTokenProvider.generateToken(details), mapper.toUserProfile(saved));
    }

    public AuthDtos.AuthResponse demoLogin(String role) {
        String normalized = role != null ? role.trim().toLowerCase() : "customer";
        return switch (normalized) {
            case "customer" -> {
                Customer c = customerRepository.findById("CUST-8421")
                        .orElseGet(() -> customerRepository.findAll().stream().findFirst()
                                .orElseThrow(() -> new ResourceNotFoundException("Demo customer account missing")));
                BookshopUserDetails details = new BookshopUserDetails(
                        c.getId(), c.getName(), c.getEmail(), c.getPasswordHash(),
                        "ROLE_CUSTOMER", "customer", c.isActive());
                yield new AuthDtos.AuthResponse(jwtTokenProvider.generateToken(details), mapper.toUserProfile(c));
            }
            case "shopkeeper", "cashier" -> issueEmployeeDemo("CASHIER");
            case "vendor" -> issueEmployeeDemo("VENDOR");
            case "manager", "admin" -> issueEmployeeDemo("ADMIN");
            default -> throw new BadRequestException("Unknown demo role: " + role);
        };
    }

    private AuthDtos.AuthResponse issueEmployeeDemo(String roleCode) {
        Employee emp = employeeRepository.findAll().stream()
                .filter(e -> roleCode.equalsIgnoreCase(e.getRoleCode()))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Demo employee missing for role: " + roleCode));
        BookshopUserDetails details = new BookshopUserDetails(
                emp.getId(), emp.getName(), emp.getEmail(), emp.getPasswordHash(),
                "ROLE_" + emp.getRoleCode(), emp.getFrontendRole(), emp.isActive());
        return new AuthDtos.AuthResponse(jwtTokenProvider.generateToken(details), mapper.toUserProfile(emp));
    }

    public AuthDtos.UserProfileDto getCurrentProfile(BookshopUserDetails principal) {
        if ("ROLE_CUSTOMER".equals(principal.getAuthorityRole())) {
            Customer c = customerRepository.findById(principal.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
            return mapper.toUserProfile(c);
        }
        Employee e = employeeRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
        return mapper.toUserProfile(e);
    }

    public List<AuthDtos.UserProfileDto> getAllUsersDirectory() {
        List<AuthDtos.UserProfileDto> all = new ArrayList<>();
        customerRepository.findAll().forEach(c -> all.add(mapper.toUserProfile(c)));
        employeeRepository.findAll().forEach(e -> all.add(mapper.toUserProfile(e)));
        return all;
    }
}
