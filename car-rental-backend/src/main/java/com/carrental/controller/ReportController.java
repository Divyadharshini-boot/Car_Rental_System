package com.carrental.controller;

import com.carrental.dto.ReportDto;
import com.carrental.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    @Autowired
    private ReportService reportService;

    @GetMapping
    public ResponseEntity<ReportDto> getReport() {
        return ResponseEntity.ok(reportService.generateReport());
    }
}
