package com.alexandria.bookshop.controller;

import com.alexandria.bookshop.dto.OperationsDtos;
import com.alexandria.bookshop.security.BookshopUserDetails;
import com.alexandria.bookshop.service.ProcurementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ProcurementController {

    private final ProcurementService procurementService;

    public ProcurementController(ProcurementService procurementService) {
        this.procurementService = procurementService;
    }

    // ==================== Customer Demands ====================

    @GetMapping("/demands")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<OperationsDtos.DemandResponse>> getAllDemands() {
        return ResponseEntity.ok(procurementService.getAllDemands());
    }

    @PostMapping("/demands")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<OperationsDtos.DemandResponse> createDemand(@Valid @RequestBody OperationsDtos.DemandRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(procurementService.createDemand(req));
    }

    @PutMapping("/demands/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER', 'VENDOR')")
    public ResponseEntity<OperationsDtos.DemandResponse> updateDemandStatus(
            @PathVariable String id,
            @Valid @RequestBody OperationsDtos.DemandStatusUpdateRequest req) {
        return ResponseEntity.ok(procurementService.updateDemandStatus(id, req));
    }

    // ==================== Vendor Purchase Orders ====================

    @GetMapping("/vendor-orders")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<OperationsDtos.VendorOrderResponse>> getAllVendorOrders() {
        return ResponseEntity.ok(procurementService.getAllVendorOrders());
    }

    @PostMapping("/vendor-orders")
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
    public ResponseEntity<OperationsDtos.VendorOrderResponse> createVendorOrder(
            @Valid @RequestBody OperationsDtos.CreateVendorOrderRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(procurementService.createVendorOrder(req));
    }

    @PutMapping("/vendor-orders/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER', 'VENDOR')")
    public ResponseEntity<OperationsDtos.VendorOrderResponse> updateVendorOrderStatus(
            @PathVariable String id,
            @Valid @RequestBody OperationsDtos.VendorOrderStatusUpdateRequest req) {
        return ResponseEntity.ok(procurementService.updateVendorOrderStatus(id, req));
    }

    // ==================== Supply Shipments ====================

    @GetMapping("/shipments")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<OperationsDtos.ShipmentResponse>> getAllShipments() {
        return ResponseEntity.ok(procurementService.getAllShipments());
    }

    @PostMapping("/shipments")
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER', 'VENDOR')")
    public ResponseEntity<OperationsDtos.ShipmentResponse> createShipment(
            @Valid @RequestBody OperationsDtos.CreateShipmentRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(procurementService.createShipment(req));
    }

    @PostMapping("/shipments/{id}/accept")
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
    public ResponseEntity<OperationsDtos.ShipmentResponse> acceptShipment(
            @PathVariable String id,
            @AuthenticationPrincipal BookshopUserDetails principal) {
        String actor = principal != null ? principal.getName() : "Store Staff";
        return ResponseEntity.ok(procurementService.acceptShipmentIntoInventory(id, actor));
    }
}
