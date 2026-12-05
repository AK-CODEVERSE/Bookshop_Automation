package com.alexandria.bookshop.repository;

import com.alexandria.bookshop.entity.VendorOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VendorOrderRepository extends JpaRepository<VendorOrder, String> {
    List<VendorOrder> findAllByOrderByOrderDateDesc();
    List<VendorOrder> findByVendorIdOrderByOrderDateDesc(String vendorId);
}
