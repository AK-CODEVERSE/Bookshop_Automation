package com.alexandria.bookshop.mapper;

import com.alexandria.bookshop.dto.*;
import com.alexandria.bookshop.entity.*;
import org.springframework.stereotype.Component;

import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class EntityMapper {

    private static final DateTimeFormatter LABEL_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd · HH:mm");

    public BookDtos.BookResponse toBookResponse(Book book) {
        BookDtos.BookResponse dto = new BookDtos.BookResponse();
        dto.setId(book.getId());
        dto.setTitle(book.getTitle());
        dto.setAuthor(book.getAuthor());
        dto.setIsbn(book.getIsbn());
        dto.setPrice(book.getPrice().doubleValue());
        dto.setOriginalPrice(book.getOriginalPrice() != null ? book.getOriginalPrice().doubleValue() : null);
        dto.setGenre(book.getCategory() != null ? book.getCategory().getName() : "Fiction");
        dto.setCover(book.getCover());
        dto.setRating(book.getRating());
        dto.setReviewCount(book.getReviewCount());
        dto.setStock(book.getStock());
        dto.setLowStockThreshold(book.getLowStockThreshold());
        dto.setLowStock(book.isLowStock() || book.getStock() == 0);
        dto.setDescription(book.getDescription());
        dto.setSynopsis(book.getSynopsis());
        dto.setSampleExcerpt(book.getSampleExcerpt());
        dto.setPublisher(book.getPublisher());
        dto.setFormat(book.getFormat());
        dto.setFeatured(book.isFeatured());
        dto.setBestseller(book.isBestseller());
        dto.setNewRelease(book.isNewRelease());
        dto.setShelfLocation(book.getShelfLocation());
        dto.setSupplierCost(book.getSupplierCost().doubleValue());
        return dto;
    }

    public AuthDtos.UserProfileDto toUserProfile(Customer c) {
        AuthDtos.UserProfileDto dto = new AuthDtos.UserProfileDto();
        dto.setId(c.getId());
        dto.setName(c.getName());
        dto.setEmail(c.getEmail());
        dto.setRole("customer");
        dto.setAuthorityRole("ROLE_CUSTOMER");
        dto.setAvatar(c.getAvatar());
        dto.setPhone(c.getPhone());
        dto.setAddress(c.getAddress());
        dto.setCity(c.getCity());
        dto.setZipCode(c.getZipCode());
        dto.setBio(c.getBio());
        if (c.getFavoriteGenres() != null && !c.getFavoriteGenres().isBlank()) {
            dto.setFavoriteGenres(Arrays.stream(c.getFavoriteGenres().split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .collect(Collectors.toList()));
        } else {
            dto.setFavoriteGenres(Collections.emptyList());
        }
        dto.setReadingGoal(c.getReadingGoal());
        dto.setMembershipCredits(c.getMembershipCredits() != null ? c.getMembershipCredits().doubleValue() : 0.0);
        dto.setJoinedDate(c.getJoinedDate());
        return dto;
    }

    public AuthDtos.UserProfileDto toUserProfile(Employee e) {
        AuthDtos.UserProfileDto dto = new AuthDtos.UserProfileDto();
        dto.setId(e.getId());
        dto.setName(e.getName());
        dto.setEmail(e.getEmail());
        dto.setRole(e.getFrontendRole());
        dto.setAuthorityRole("ROLE_" + e.getRoleCode());
        dto.setAvatar(e.getAvatar());
        dto.setPhone(e.getPhone());
        dto.setStaffTitle(e.getStaffTitle());
        dto.setVendorCompany(e.getVendorCompany());
        dto.setJoinedDate(e.getJoinedDate());
        dto.setMembershipCredits(0.0);
        dto.setOperationalSummary(e.getOperationalSummary());
        return dto;
    }

    public ManagementDtos.EmployeeResponse toEmployeeResponse(Employee e) {
        ManagementDtos.EmployeeResponse dto = new ManagementDtos.EmployeeResponse();
        dto.setId(e.getId());
        dto.setName(e.getName());
        dto.setEmail(e.getEmail());
        dto.setRoleCode(e.getRoleCode());
        dto.setFrontendRole(e.getFrontendRole());
        dto.setAccessLevel(e.getAccessLevel());
        dto.setCanManageCatalogAndDeleteBooks(e.canManageCatalogAndDeleteBooks());
        dto.setCanViewFinancialReports(e.canViewFinancialReports());
        dto.setMaxDiscountPercent(e.getMaxDiscountPercent());
        dto.setOperationalSummary(e.getOperationalSummary());
        dto.setPhone(e.getPhone());
        dto.setStaffTitle(e.getStaffTitle());
        dto.setVendorCompany(e.getVendorCompany());
        dto.setJoinedDate(e.getJoinedDate());
        dto.setAvatar(e.getAvatar());
        dto.setActive(e.isActive());
        return dto;
    }

    public OrderDtos.OrderResponse toOrderResponse(Order o) {
        OrderDtos.OrderResponse dto = new OrderDtos.OrderResponse();
        dto.setId(o.getId());
        dto.setCustomerId(o.getCustomerRefId());
        dto.setCustomerName(o.getCustomerName());
        dto.setCustomerEmail(o.getCustomerEmail());
        List<OrderDtos.OrderItemResponse> itemDtos = o.getItems().stream().map(oi -> {
            OrderDtos.OrderItemResponse item = new OrderDtos.OrderItemResponse();
            item.setBookId(oi.getBook().getId());
            item.setTitle(oi.getTitle());
            item.setAuthor(oi.getAuthor());
            item.setIsbn(oi.getIsbn());
            item.setPrice(oi.getUnitPrice().doubleValue());
            item.setQuantity(oi.getQuantity());
            return item;
        }).collect(Collectors.toList());
        dto.setItems(itemDtos);
        dto.setSubtotal(o.getSubtotal().doubleValue());
        dto.setCreditsUsed(o.getCreditsUsed().doubleValue());
        dto.setTax(o.getTax().doubleValue());
        dto.setTotal(o.getTotal().doubleValue());
        dto.setCreditsEarned(o.getCreditsEarned().doubleValue());
        if (o.getPayment() != null) {
            dto.setPaymentMethod(o.getPayment().getPaymentMethod().getLabel());
            dto.setPaymentDetails(o.getPayment().getPaymentDetails());
            dto.setPaymentStatus(o.getPayment().getStatus().name());
            dto.setTransactionReference(o.getPayment().getTransactionReference());
        } else {
            dto.setPaymentMethod("Cash");
            dto.setPaymentStatus("PENDING");
        }
        dto.setStatus(o.getStatus());
        dto.setCreatedAt(o.getCreatedAtLabel() != null ? o.getCreatedAtLabel()
                : (o.getCreatedAt() != null ? o.getCreatedAt().format(LABEL_FMT) : ""));
        dto.setHandledByRole(o.getHandledByRole());
        dto.setInvoiceNumber(o.getInvoiceNumber());
        return dto;
    }

    public OrderDtos.PaymentResponse toPaymentResponse(Payment p) {
        OrderDtos.PaymentResponse dto = new OrderDtos.PaymentResponse();
        dto.setId(p.getId());
        dto.setOrderId(p.getOrder().getId());
        dto.setInvoiceNumber(p.getOrder().getInvoiceNumber());
        dto.setPaymentMethod(p.getPaymentMethod().getLabel());
        dto.setAmount(p.getAmount().doubleValue());
        dto.setStatus(p.getStatus().name());
        dto.setTransactionReference(p.getTransactionReference());
        dto.setPaymentDetails(p.getPaymentDetails());
        dto.setProcessedAt(p.getProcessedAt() != null ? p.getProcessedAt().format(LABEL_FMT) : "");
        return dto;
    }

    public ManagementDtos.InventoryTransactionDto toInventoryTxDto(InventoryTransaction tx) {
        ManagementDtos.InventoryTransactionDto dto = new ManagementDtos.InventoryTransactionDto();
        dto.setId(tx.getId());
        dto.setBookId(tx.getBook().getId());
        dto.setBookTitle(tx.getBook().getTitle());
        dto.setTransactionType(tx.getTransactionType().name());
        dto.setQuantityDelta(tx.getQuantityDelta());
        dto.setPreviousStock(tx.getPreviousStock());
        dto.setNewStock(tx.getNewStock());
        dto.setReferenceId(tx.getReferenceId());
        dto.setNotes(tx.getNotes());
        dto.setPerformedBy(tx.getPerformedBy());
        dto.setCreatedAt(tx.getCreatedAt() != null ? tx.getCreatedAt().format(LABEL_FMT) : "");
        return dto;
    }

    public OperationsDtos.DemandResponse toDemandResponse(CustomerDemand d) {
        OperationsDtos.DemandResponse dto = new OperationsDtos.DemandResponse();
        dto.setId(d.getId());
        dto.setCustomerId(d.getCustomerId());
        dto.setCustomerName(d.getCustomerName());
        dto.setCustomerEmail(d.getCustomerEmail());
        dto.setCustomerPhone(d.getCustomerPhone());
        dto.setBookTitle(d.getBookTitle());
        dto.setBookAuthor(d.getBookAuthor());
        dto.setIsbn(d.getIsbn());
        dto.setGenre(d.getGenre());
        dto.setNotes(d.getNotes());
        dto.setUrgency(d.getUrgency());
        dto.setStatus(d.getStatus());
        dto.setCreatedAt(d.getCreatedAtLabel() != null ? d.getCreatedAtLabel()
                : (d.getCreatedAt() != null ? d.getCreatedAt().toLocalDate().toString() : ""));
        dto.setVendorPoNumber(d.getVendorPoNumber());
        return dto;
    }

    public OperationsDtos.VendorOrderResponse toVendorOrderResponse(VendorOrder vo) {
        OperationsDtos.VendorOrderResponse dto = new OperationsDtos.VendorOrderResponse();
        dto.setId(vo.getId());
        dto.setOrderNumber(vo.getOrderNumber());
        dto.setPlacedByRole(vo.getPlacedByRole());
        dto.setPlacedByName(vo.getPlacedByName());
        dto.setPlacedById(vo.getPlacedById());
        dto.setVendorId(vo.getVendorId());
        dto.setVendorCompany(vo.getVendorCompany());
        dto.setItems(vo.getItems().stream().map(i -> {
            OperationsDtos.VendorOrderItemDto item = new OperationsDtos.VendorOrderItemDto();
            item.setBookId(i.getBookId());
            item.setTitle(i.getTitle());
            item.setAuthor(i.getAuthor());
            item.setIsbn(i.getIsbn());
            item.setQuantity(i.getQuantity());
            item.setUnitWholesalePrice(i.getUnitWholesalePrice().doubleValue());
            item.setTotalPrice(i.getTotalPrice().doubleValue());
            return item;
        }).collect(Collectors.toList()));
        dto.setTotalQuantity(vo.getTotalQuantity());
        dto.setTotalAmount(vo.getTotalAmount().doubleValue());
        dto.setStatus(vo.getStatus());
        dto.setPriority(vo.getPriority());
        dto.setOrderDate(vo.getOrderDate());
        dto.setExpectedDeliveryDate(vo.getExpectedDeliveryDate());
        dto.setConfirmedDate(vo.getConfirmedDate());
        dto.setDispatchDate(vo.getDispatchDate());
        dto.setDeliveredDate(vo.getDeliveredDate());
        dto.setCarrier(vo.getCarrier());
        dto.setTrackingNumber(vo.getTrackingNumber());
        dto.setNotes(vo.getNotes());
        dto.setVendorNotes(vo.getVendorNotes());
        dto.setLinkedDemandId(vo.getLinkedDemandId());
        return dto;
    }

    public OperationsDtos.ShipmentResponse toShipmentResponse(SupplyShipment s) {
        OperationsDtos.ShipmentResponse dto = new OperationsDtos.ShipmentResponse();
        dto.setId(s.getId());
        dto.setVendorId(s.getVendorId());
        dto.setVendorCompany(s.getVendorCompany());
        dto.setItems(s.getItems().stream().map(i -> {
            OperationsDtos.ShipmentItemDto item = new OperationsDtos.ShipmentItemDto();
            item.setBookId(i.getBookId());
            item.setBookTitle(i.getBookTitle());
            item.setIsbn(i.getIsbn());
            item.setQuantity(i.getQuantity());
            item.setUnitWholesaleCost(i.getUnitWholesaleCost().doubleValue());
            return item;
        }).collect(Collectors.toList()));
        dto.setTotalWholesaleValue(s.getTotalWholesaleValue().doubleValue());
        dto.setStatus(s.getStatus());
        dto.setTrackingNumber(s.getTrackingNumber());
        dto.setCarrier(s.getCarrier());
        dto.setDispatchDate(s.getDispatchDate());
        dto.setEstimatedDeliveryDate(s.getEstimatedDeliveryDate());
        dto.setReceivedDate(s.getReceivedDate());
        dto.setNotes(s.getNotes());
        dto.setPurchaseOrderId(s.getPurchaseOrderId());
        return dto;
    }

    public OperationsDtos.ReviewResponse toReviewResponse(Review r) {
        OperationsDtos.ReviewResponse dto = new OperationsDtos.ReviewResponse();
        dto.setId(r.getId());
        dto.setBookId(r.getBookId());
        dto.setBookTitle(r.getBookTitle());
        dto.setCustomerId(r.getCustomerId());
        dto.setCustomerName(r.getCustomerName());
        dto.setRating(r.getRating());
        dto.setComment(r.getComment());
        dto.setCreatedAt(r.getCreatedAtLabel());
        dto.setVerifiedPurchase(r.isVerifiedPurchase());
        return dto;
    }
}
