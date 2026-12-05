package com.alexandria.bookshop.report;

/**
 * Generic ReportGenerator interface defining contract for analytical and operational reports.
 */
public interface ReportGenerator<T, P> {
    String getReportName();
    T generate(P parameter);
}
