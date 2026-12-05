package com.alexandria.bookshop.service;

import com.alexandria.bookshop.dto.OperationsDtos;
import com.alexandria.bookshop.entity.*;
import com.alexandria.bookshop.exception.BadRequestException;
import com.alexandria.bookshop.exception.ResourceNotFoundException;
import com.alexandria.bookshop.mapper.EntityMapper;
import com.alexandria.bookshop.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class ProcurementService {

    private final CustomerDemandRepository demandRepository;
    private final VendorOrderRepository vendorOrderRepository;
    private final SupplyShipmentRepository shipmentRepository;
    private final BookRepository bookRepository;
    private final InventoryService inventoryService;
    private final EntityMapper mapper;
    private final Random random = new Random();

    public ProcurementService(CustomerDemandRepository demandRepository,
                              VendorOrderRepository vendorOrderRepository,
                              SupplyShipmentRepository shipmentRepository,
                              BookRepository bookRepository,
                              InventoryService inventoryService,
                              EntityMapper mapper) {
        this.demandRepository = demandRepository;
        this.vendorOrderRepository = vendorOrderRepository;
        this.shipmentRepository = shipmentRepository;
        this.bookRepository = bookRepository;
        this.inventoryService = inventoryService;
        this.mapper = mapper;
    }

    // ==================== Customer Demands ====================

    public List<OperationsDtos.DemandResponse> getAllDemands() {
        return demandRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(mapper::toDemandResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public OperationsDtos.DemandResponse createDemand(OperationsDtos.DemandRequest req) {
        CustomerDemand d = new CustomerDemand();
        d.setId("DMD-" + (100 + random.nextInt(900)));
        d.setCustomerId(req.getCustomerId());
        d.setCustomerName(req.getCustomerName());
        d.setCustomerEmail(req.getCustomerEmail());
        d.setCustomerPhone(req.getCustomerPhone());
        d.setBookTitle(req.getBookTitle());
        d.setBookAuthor(req.getBookAuthor());
        d.setIsbn(req.getIsbn());
        d.setGenre(req.getGenre());
        d.setNotes(req.getNotes());
        d.setUrgency(req.getUrgency() != null ? req.getUrgency() : "Standard");
        d.setStatus("Pending Review");
        d.setCreatedAtLabel(LocalDate.now().toString());
        return mapper.toDemandResponse(demandRepository.save(d));
    }

    @Transactional
    public OperationsDtos.DemandResponse updateDemandStatus(String id, OperationsDtos.DemandStatusUpdateRequest req) {
        CustomerDemand d = demandRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Demand not found: " + id));
        d.setStatus(req.getStatus());
        if (req.getVendorPoNumber() != null) {
            d.setVendorPoNumber(req.getVendorPoNumber());
        }
        return mapper.toDemandResponse(demandRepository.save(d));
    }

    // ==================== Vendor Purchase Orders ====================

    public List<OperationsDtos.VendorOrderResponse> getAllVendorOrders() {
        return vendorOrderRepository.findAllByOrderByOrderDateDesc().stream()
                .map(mapper::toVendorOrderResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public OperationsDtos.VendorOrderResponse createVendorOrder(OperationsDtos.CreateVendorOrderRequest req) {
        VendorOrder vo = new VendorOrder();
        String poNumber = "PO-2026-" + (100 + random.nextInt(899));
        while (vendorOrderRepository.existsById(poNumber)) {
            poNumber = "PO-2026-" + (100 + random.nextInt(899));
        }
        vo.setId(poNumber);
        vo.setOrderNumber(poNumber);
        vo.setPlacedByRole(req.getPlacedByRole() != null ? req.getPlacedByRole() : "Manager");
        vo.setPlacedByName(req.getPlacedByName() != null ? req.getPlacedByName() : "Clara Oswald");
        vo.setPlacedById(req.getPlacedById() != null ? req.getPlacedById() : "MGR-001");
        vo.setVendorId(req.getVendorId() != null ? req.getVendorId() : "VND-501");
        vo.setVendorCompany(req.getVendorCompany() != null ? req.getVendorCompany()
                : "Apex Literary & University Distributors (Kolkata & National)");
        vo.setStatus("Pending Confirmation");
        vo.setPriority(req.getPriority() != null ? req.getPriority() : "Standard");
        vo.setOrderDate(LocalDate.now().toString());
        vo.setExpectedDeliveryDate(req.getExpectedDeliveryDate());
        vo.setNotes(req.getNotes());
        vo.setLinkedDemandId(req.getLinkedDemandId());

        int totalQty = 0;
        BigDecimal totalAmt = BigDecimal.ZERO;
        for (OperationsDtos.VendorOrderItemDto itemDto : req.getItems()) {
            VendorOrderItem item = new VendorOrderItem();
            item.setBookId(itemDto.getBookId());
            item.setTitle(itemDto.getTitle());
            item.setAuthor(itemDto.getAuthor() != null ? itemDto.getAuthor() : "Unknown Author");
            item.setIsbn(itemDto.getIsbn() != null ? itemDto.getIsbn() : "N/A");
            item.setQuantity(itemDto.getQuantity());
            BigDecimal unitPrice = BigDecimal.valueOf(itemDto.getUnitWholesalePrice()).setScale(2, RoundingMode.HALF_UP);
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(itemDto.getQuantity())).setScale(2, RoundingMode.HALF_UP);
            item.setUnitWholesalePrice(unitPrice);
            item.setTotalPrice(lineTotal);
            vo.addItem(item);
            totalQty += itemDto.getQuantity();
            totalAmt = totalAmt.add(lineTotal);
        }
        vo.setTotalQuantity(totalQty);
        vo.setTotalAmount(totalAmt.setScale(2, RoundingMode.HALF_UP));

        VendorOrder saved = vendorOrderRepository.save(vo);

        if (req.getLinkedDemandId() != null && !req.getLinkedDemandId().isBlank()) {
            demandRepository.findById(req.getLinkedDemandId()).ifPresent(demand -> {
                demand.setStatus("Order Placed with Vendor");
                demand.setVendorPoNumber(saved.getOrderNumber());
                demandRepository.save(demand);
            });
        }

        return mapper.toVendorOrderResponse(saved);
    }

    @Transactional
    public OperationsDtos.VendorOrderResponse updateVendorOrderStatus(String id, OperationsDtos.VendorOrderStatusUpdateRequest req) {
        VendorOrder vo = vendorOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor order not found: " + id));
        String status = req.getStatus();
        vo.setStatus(status);
        String today = LocalDate.now().toString();
        if ("Order Confirmed".equalsIgnoreCase(status) && vo.getConfirmedDate() == null) {
            vo.setConfirmedDate(today);
        } else if ("Dispatched".equalsIgnoreCase(status) || "In Transit".equalsIgnoreCase(status)) {
            if (vo.getDispatchDate() == null) vo.setDispatchDate(today);
        } else if ("Delivered to Store".equalsIgnoreCase(status) || "Accepted into Stock".equalsIgnoreCase(status)) {
            if (vo.getDeliveredDate() == null) vo.setDeliveredDate(today);
        }
        if (req.getCarrier() != null) vo.setCarrier(req.getCarrier());
        if (req.getTrackingNumber() != null) vo.setTrackingNumber(req.getTrackingNumber());
        if (req.getVendorNotes() != null) vo.setVendorNotes(req.getVendorNotes());
        if (req.getExpectedDeliveryDate() != null) vo.setExpectedDeliveryDate(req.getExpectedDeliveryDate());

        // Auto-create arrival shipment when vendor marks order Delivered to Store if not present
        if ("Delivered to Store".equalsIgnoreCase(status)) {
            boolean shipmentExists = shipmentRepository.findAll().stream()
                    .anyMatch(s -> id.equals(s.getPurchaseOrderId()));
            if (!shipmentExists) {
                SupplyShipment shipment = new SupplyShipment();
                shipment.setId("SHP-" + (100 + random.nextInt(900)));
                shipment.setVendorId(vo.getVendorId());
                shipment.setVendorCompany(vo.getVendorCompany());
                shipment.setStatus("Arrived at Store");
                shipment.setTrackingNumber(vo.getTrackingNumber() != null ? vo.getTrackingNumber() : "TRK-" + vo.getOrderNumber());
                shipment.setCarrier(vo.getCarrier());
                shipment.setDispatchDate(vo.getDispatchDate() != null ? vo.getDispatchDate() : today);
                shipment.setEstimatedDeliveryDate(vo.getExpectedDeliveryDate());
                shipment.setNotes("Auto-logged consignment for PO " + vo.getOrderNumber());
                shipment.setPurchaseOrderId(vo.getId());
                shipment.setTotalWholesaleValue(vo.getTotalAmount());
                for (VendorOrderItem voi : vo.getItems()) {
                    SupplyShipmentItem si = new SupplyShipmentItem();
                    si.setBookId(voi.getBookId());
                    si.setBookTitle(voi.getTitle());
                    si.setIsbn(voi.getIsbn());
                    si.setQuantity(voi.getQuantity());
                    si.setUnitWholesaleCost(voi.getUnitWholesalePrice());
                    shipment.addItem(si);
                }
                shipmentRepository.save(shipment);
            }
        }

        return mapper.toVendorOrderResponse(vendorOrderRepository.save(vo));
    }

    // ==================== Supply Shipments ====================

    public List<OperationsDtos.ShipmentResponse> getAllShipments() {
        return shipmentRepository.findAllByOrderByDispatchDateDesc().stream()
                .map(mapper::toShipmentResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public OperationsDtos.ShipmentResponse createShipment(OperationsDtos.CreateShipmentRequest req) {
        SupplyShipment s = new SupplyShipment();
        s.setId("SHP-" + (100 + random.nextInt(900)));
        s.setVendorId(req.getVendorId() != null ? req.getVendorId() : "VND-501");
        s.setVendorCompany(req.getVendorCompany() != null ? req.getVendorCompany()
                : "Apex Literary & University Distributors (Kolkata & National)");
        s.setStatus(req.getStatus() != null ? req.getStatus() : "Arrived at Store");
        s.setTrackingNumber(req.getTrackingNumber() != null && !req.getTrackingNumber().isBlank()
                ? req.getTrackingNumber() : "TRK-APEX-" + (100000 + random.nextInt(899999)));
        s.setCarrier(req.getCarrier());
        s.setDispatchDate(req.getDispatchDate() != null ? req.getDispatchDate() : LocalDate.now().toString());
        s.setEstimatedDeliveryDate(req.getEstimatedDeliveryDate());
        s.setNotes(req.getNotes());
        s.setPurchaseOrderId(req.getPurchaseOrderId());

        BigDecimal totalValue = BigDecimal.ZERO;
        for (OperationsDtos.ShipmentItemDto itemDto : req.getItems()) {
            SupplyShipmentItem si = new SupplyShipmentItem();
            si.setBookId(itemDto.getBookId());
            si.setBookTitle(itemDto.getBookTitle());
            si.setIsbn(itemDto.getIsbn() != null ? itemDto.getIsbn() : "N/A");
            si.setQuantity(itemDto.getQuantity());
            BigDecimal cost = BigDecimal.valueOf(itemDto.getUnitWholesaleCost()).setScale(2, RoundingMode.HALF_UP);
            si.setUnitWholesaleCost(cost);
            s.addItem(si);
            totalValue = totalValue.add(cost.multiply(BigDecimal.valueOf(itemDto.getQuantity())));
        }
        s.setTotalWholesaleValue(totalValue.setScale(2, RoundingMode.HALF_UP));

        return mapper.toShipmentResponse(shipmentRepository.save(s));
    }

    @Transactional
    public OperationsDtos.ShipmentResponse acceptShipmentIntoInventory(String shipmentId, String actor) {
        SupplyShipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found: " + shipmentId));

        if ("Accepted into Stock".equalsIgnoreCase(shipment.getStatus())) {
            throw new BadRequestException("Shipment " + shipmentId + " has already been accepted into stock");
        }

        for (SupplyShipmentItem item : shipment.getItems()) {
            bookRepository.findById(item.getBookId()).ifPresent(book -> {
                inventoryService.restockFromShipment(book, item.getQuantity(), shipment.getId(), actor);
                // Update matching pending customer demands
                demandRepository.findAll().stream()
                        .filter(d -> d.getBookTitle().equalsIgnoreCase(book.getTitle())
                                && ("Order Placed with Vendor".equals(d.getStatus()) || "Pending Review".equals(d.getStatus())))
                        .forEach(d -> {
                            d.setStatus("Arrived in Stock");
                            demandRepository.save(d);
                        });
            });
        }

        shipment.setStatus("Accepted into Stock");
        shipment.setReceivedDate(LocalDate.now().toString());
        SupplyShipment saved = shipmentRepository.save(shipment);

        if (shipment.getPurchaseOrderId() != null) {
            vendorOrderRepository.findById(shipment.getPurchaseOrderId()).ifPresent(vo -> {
                vo.setStatus("Accepted into Stock");
                vo.setDeliveredDate(LocalDate.now().toString());
                vendorOrderRepository.save(vo);
            });
        }

        return mapper.toShipmentResponse(saved);
    }
}
