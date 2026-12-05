package com.alexandria.bookshop.service;

import com.alexandria.bookshop.dto.ManagementDtos;
import com.alexandria.bookshop.entity.Admin;
import com.alexandria.bookshop.entity.Cashier;
import com.alexandria.bookshop.entity.Employee;
import com.alexandria.bookshop.entity.VendorPartner;
import com.alexandria.bookshop.exception.BadRequestException;
import com.alexandria.bookshop.exception.ResourceNotFoundException;
import com.alexandria.bookshop.mapper.EntityMapper;
import com.alexandria.bookshop.repository.EmployeeRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;
    private final EntityMapper mapper;
    private final Random random = new Random();

    public EmployeeService(EmployeeRepository employeeRepository,
                           PasswordEncoder passwordEncoder,
                           EntityMapper mapper) {
        this.employeeRepository = employeeRepository;
        this.passwordEncoder = passwordEncoder;
        this.mapper = mapper;
    }

    public List<ManagementDtos.EmployeeResponse> getAllEmployees() {
        return employeeRepository.findAll().stream()
                .map(mapper::toEmployeeResponse)
                .collect(Collectors.toList());
    }

    public ManagementDtos.EmployeeResponse getEmployeeById(String id) {
        return mapper.toEmployeeResponse(findById(id));
    }

    @Transactional
    public ManagementDtos.EmployeeResponse createEmployee(ManagementDtos.EmployeeCreateRequest req) {
        String normalizedEmail = req.getEmail().trim().toLowerCase();
        if (employeeRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BadRequestException("Employee already exists with email: " + normalizedEmail);
        }

        String roleUpper = req.getRole().trim().toUpperCase();
        Employee employee;
        String prefix;
        if ("ADMIN".equals(roleUpper) || "MANAGER".equals(roleUpper)) {
            employee = new Admin();
            prefix = "MGR-";
        } else if ("CASHIER".equals(roleUpper) || "SHOPKEEPER".equals(roleUpper)) {
            employee = new Cashier();
            prefix = "STF-";
        } else if ("VENDOR".equals(roleUpper)) {
            employee = new VendorPartner();
            prefix = "VND-";
        } else {
            throw new BadRequestException("Unsupported employee role: " + req.getRole());
        }

        employee.setId(prefix + (100 + random.nextInt(899)));
        employee.setName(req.getName().trim());
        employee.setEmail(normalizedEmail);
        employee.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        employee.setPhone(req.getPhone());
        employee.setStaffTitle(req.getStaffTitle() != null ? req.getStaffTitle() : employee.getRoleCode() + " Associate");
        employee.setVendorCompany(req.getVendorCompany());
        employee.setJoinedDate("Staff since " + LocalDate.now().getYear());
        employee.setAvatar("https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80");

        return mapper.toEmployeeResponse(employeeRepository.save(employee));
    }

    @Transactional
    public void deactivateEmployee(String id) {
        Employee emp = findById(id);
        emp.setActive(false);
        employeeRepository.save(emp);
    }

    public Employee findById(String id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with ID: " + id));
    }
}
