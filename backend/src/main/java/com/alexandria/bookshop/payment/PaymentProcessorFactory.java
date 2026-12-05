package com.alexandria.bookshop.payment;

import com.alexandria.bookshop.entity.PaymentMethod;
import com.alexandria.bookshop.exception.BadRequestException;
import org.springframework.stereotype.Component;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/**
 * Factory resolving PaymentProcessor implementations dynamically using runtime polymorphism.
 */
@Component
public class PaymentProcessorFactory {

    private final Map<PaymentMethod, PaymentProcessor> processors = new EnumMap<>(PaymentMethod.class);

    public PaymentProcessorFactory(List<PaymentProcessor> processorList) {
        for (PaymentProcessor processor : processorList) {
            processors.put(processor.getSupportedMethod(), processor);
        }
    }

    public PaymentProcessor getProcessor(PaymentMethod method) {
        PaymentProcessor processor = processors.get(method);
        if (processor == null) {
            throw new BadRequestException("No payment processor configured for method: " + method);
        }
        return processor;
    }
}
