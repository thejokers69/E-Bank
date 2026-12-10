package com.dev.ebankbackend.dtos;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class AssistantProviderDTO {
    private String id;
    private String name;
    private String docsUrl;
    private String defaultModel;
    private List<AssistantModelDTO> models = new ArrayList<>();
}