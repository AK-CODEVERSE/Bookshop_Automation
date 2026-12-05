package com.alexandria.bookshop.security;

import com.alexandria.bookshop.entity.Customer;
import com.alexandria.bookshop.entity.Employee;
import com.alexandria.bookshop.repository.CustomerRepository;
import com.alexandria.bookshop.repository.EmployeeRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final EmployeeRepository employeeRepository;
    private final CustomerRepository customerRepository;

    public CustomUserDetailsService(EmployeeRepository employeeRepository,
                                    CustomerRepository customerRepository) {
        this.employeeRepository = employeeRepository;
        this.customerRepository = customerRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        String normalized = email.trim().toLowerCase();

        var empOpt = employeeRepository.findByEmailIgnoreCase(normalized);
        if (empOpt.isPresent()) {
            Employee e = empOpt.get();
            return new BookshopUserDetails(
                    e.getId(),
                    e.getName(),
                    e.getEmail(),
                    e.getPasswordHash(),
                    "ROLE_" + e.getRoleCode(),
                    e.getFrontendRole(),
                    e.isActive()
            );
        }

        Customer c = customerRepository.findByEmailIgnoreCase(normalized)
                .orElseThrow(() -> new UsernameNotFoundException("No user found with email: " + normalized));

        return new BookshopUserDetails(
                c.getId(),
                c.getName(),
                c.getEmail(),
                c.getPasswordHash(),
                "ROLE_CUSTOMER",
                "customer",
                c.isActive()
        );
    }
}
