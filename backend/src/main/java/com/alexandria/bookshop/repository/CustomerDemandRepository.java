package com.alexandria.bookshop.repository;

import com.alexandria.bookshop.entity.CustomerDemand;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CustomerDemandRepository extends JpaRepository<CustomerDemand, String> {
    List<CustomerDemand> findAllByOrderByCreatedAtDesc();
    List<CustomerDemand> findByCustomerIdOrderByCreatedAtDesc(String customerId);
}
