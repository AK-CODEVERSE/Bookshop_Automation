package com.alexandria.bookshop.service;

import com.alexandria.bookshop.dto.AuthDtos;
import com.alexandria.bookshop.dto.ManagementDtos;
import com.alexandria.bookshop.dto.OrderDtos;
import com.alexandria.bookshop.entity.Customer;
import com.alexandria.bookshop.exception.BadRequestException;
import com.alexandria.bookshop.exception.ResourceNotFoundException;
import com.alexandria.bookshop.mapper.EntityMapper;
import com.alexandria.bookshop.repository.CustomerRepository;
import com.alexandria.bookshop.repository.OrderRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final OrderRepository orderRepository;
    private final PasswordEncoder passwordEncoder;
    private final EntityMapper mapper;
    private final Random random = new Random();

    public CustomerService(CustomerRepository customerRepository,
                           OrderRepository orderRepository,
                           PasswordEncoder passwordEncoder,
                           EntityMapper mapper) {
        this.customerRepository = customerRepository;
        this.orderRepository = orderRepository;
        this.passwordEncoder = passwordEncoder;
        this.mapper = mapper;
    }

    public List<AuthDtos.UserProfileDto> getAllCustomers() {
        return customerRepository.findAll().stream()
                .map(mapper::toUserProfile)
                .collect(Collectors.toList());
    }

    public AuthDtos.UserProfileDto getCustomerById(String id) {
        return mapper.toUserProfile(findEntityById(id));
    }

    public List<AuthDtos.UserProfileDto> searchCustomers(String query) {
        if (query == null || query.isBlank()) {
            return getAllCustomers();
        }
        return customerRepository.searchCustomers(query.trim()).stream()
                .map(mapper::toUserProfile)
                .collect(Collectors.toList());
    }

    public List<OrderDtos.OrderResponse> getCustomerOrders(String customerId) {
        Customer customer = findEntityById(customerId);
        return orderRepository.findByCustomerRefIdOrderByCreatedAtDesc(customer.getId()).stream()
                .map(mapper::toOrderResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public AuthDtos.UserProfileDto createCustomer(ManagementDtos.CustomerCreateRequest req) {
        String normalizedEmail = req.getEmail().trim().toLowerCase();
        if (customerRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BadRequestException("Customer already exists with email: " + normalizedEmail);
        }

        Customer c = new Customer();
        c.setId(generateUniqueCustomerId());
        c.setName(req.getName().trim());
        c.setEmail(normalizedEmail);
        String rawPwd = (req.getPassword() != null && !req.getPassword().isBlank())
                ? req.getPassword() : "Alexandria@123";
        c.setPasswordHash(passwordEncoder.encode(rawPwd));
        c.setAvatar("https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80");
        c.setPhone(req.getPhone());
        c.setAddress(req.getAddress());
        c.setCity(req.getCity());
        c.setZipCode(req.getZipCode());
        c.setBio(req.getBio());
        if (req.getFavoriteGenres() != null) {
            c.setFavoriteGenres(String.join(",", req.getFavoriteGenres()));
        }
        if (req.getReadingGoal() != null) {
            c.setReadingGoal(req.getReadingGoal());
        }
        double credits = req.getInitialCredits() != null ? req.getInitialCredits() : 250.0;
        c.setMembershipCredits(BigDecimal.valueOf(Math.max(0, credits)));
        c.setJoinedDate("Joined " + LocalDate.now().format(DateTimeFormatter.ofPattern("MMM yyyy")));

        return mapper.toUserProfile(customerRepository.save(c));
    }

    @Transactional
    public AuthDtos.UserProfileDto updateCustomer(String id, ManagementDtos.CustomerUpdateRequest req) {
        Customer c = findEntityById(id);
        if (req.getName() != null && !req.getName().isBlank()) c.setName(req.getName().trim());
        if (req.getPhone() != null) c.setPhone(req.getPhone());
        if (req.getAddress() != null) c.setAddress(req.getAddress());
        if (req.getCity() != null) c.setCity(req.getCity());
        if (req.getZipCode() != null) c.setZipCode(req.getZipCode());
        if (req.getBio() != null) c.setBio(req.getBio());
        if (req.getAvatar() != null && !req.getAvatar().isBlank()) c.setAvatar(req.getAvatar());
        if (req.getFavoriteGenres() != null) c.setFavoriteGenres(String.join(",", req.getFavoriteGenres()));
        if (req.getReadingGoal() != null) c.setReadingGoal(req.getReadingGoal());
        return mapper.toUserProfile(customerRepository.save(c));
    }

    @Transactional
    public void deleteCustomer(String id) {
        Customer c = findEntityById(id);
        // Detach historical orders softly before deleting patron record
        orderRepository.findByCustomerRefIdOrderByCreatedAtDesc(id).forEach(order -> {
            order.setCustomer(null);
            orderRepository.save(order);
        });
        customerRepository.delete(c);
    }

    public Customer findEntityById(String id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + id));
    }

    public String generateUniqueCustomerId() {
        String candidate;
        do {
            candidate = "CUST-" + (1000 + random.nextInt(9000));
        } while (customerRepository.existsById(candidate));
        return candidate;
    }
}
