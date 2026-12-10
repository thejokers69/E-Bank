package com.dev.ebankbackend.dtos;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class AssistantConfigDTO {
    private String catalogVersion;
    private List<AssistantProviderDTO> providers = new ArrayList<>();
}