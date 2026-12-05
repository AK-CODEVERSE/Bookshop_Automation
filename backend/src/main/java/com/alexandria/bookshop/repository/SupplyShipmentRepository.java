package com.alexandria.bookshop.repository;

import com.alexandria.bookshop.entity.SupplyShipment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SupplyShipmentRepository extends JpaRepository<SupplyShipment, String> {
    List<SupplyShipment> findAllByOrderByDispatchDateDesc();
    List<SupplyShipment> findByVendorIdOrderByDispatchDateDesc(String vendorId);
}
