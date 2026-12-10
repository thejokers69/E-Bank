package com.dev.ebankbackend.dtos;

import com.dev.ebankbackend.enums.AccountStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AssistantAccountSummaryDTO {
    private String id;
    private String type;
    private double balance;
    private AccountStatus status;
    private String customerName;
}