package com.alexandria.bookshop.service;

import com.alexandria.bookshop.dto.OrderDtos;
import com.alexandria.bookshop.entity.Order;
import com.alexandria.bookshop.entity.Payment;
import com.alexandria.bookshop.entity.PaymentMethod;
import com.alexandria.bookshop.exception.ResourceNotFoundException;
import com.alexandria.bookshop.mapper.EntityMapper;
import com.alexandria.bookshop.payment.PaymentProcessor;
import com.alexandria.bookshop.payment.PaymentProcessorFactory;
import com.alexandria.bookshop.repository.OrderRepository;
import com.alexandria.bookshop.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final PaymentProcessorFactory processorFactory;
    private final EntityMapper mapper;

    public PaymentService(PaymentRepository paymentRepository,
                          OrderRepository orderRepository,
                          PaymentProcessorFactory processorFactory,
                          EntityMapper mapper) {
        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
        this.processorFactory = processorFactory;
        this.mapper = mapper;
    }

    public OrderDtos.PaymentResponse getPaymentById(Long id) {
        Payment p = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with ID: " + id));
        return mapper.toPaymentResponse(p);
    }

    public OrderDtos.PaymentResponse getPaymentByOrderId(String orderId) {
        Payment p = paymentRepository.findByOrder_Id(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found for order: " + orderId));
        return mapper.toPaymentResponse(p);
    }

    @Transactional
    public OrderDtos.PaymentResponse processOrderPayment(OrderDtos.PaymentProcessRequest req) {
        Order order = orderRepository.findById(req.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with ID: " + req.getOrderId()));

        PaymentMethod method = PaymentMethod.fromString(req.getPaymentMethod());
        PaymentProcessor processor = processorFactory.getProcessor(method);

        Payment existing = order.getPayment();
        Payment processed = processor.processPayment(order, req.getPaymentDetails());
        if (existing != null) {
            existing.setPaymentMethod(processed.getPaymentMethod());
            existing.setStatus(processed.getStatus());
            existing.setTransactionReference(processed.getTransactionReference());
            existing.setPaymentDetails(processed.getPaymentDetails());
            existing.setProcessedAt(processed.getProcessedAt());
            return mapper.toPaymentResponse(paymentRepository.save(existing));
        } else {
            order.attachPayment(processed);
            orderRepository.save(order);
            return mapper.toPaymentResponse(processed);
        }
    }
}
