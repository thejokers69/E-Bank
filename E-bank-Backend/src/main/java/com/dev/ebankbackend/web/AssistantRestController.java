package com.dev.ebankbackend.web;

import com.dev.ebankbackend.dtos.AssistantConfigDTO;
import com.dev.ebankbackend.dtos.AssistantContextDTO;
import com.dev.ebankbackend.services.AssistantConfigService;
import com.dev.ebankbackend.services.AssistantContextService;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin("*")
public class AssistantRestController {

    private final AssistantContextService assistantContextService;
    private final AssistantConfigService assistantConfigService;

    public AssistantRestController(
            AssistantContextService assistantContextService,
            AssistantConfigService assistantConfigService
    ) {
        this.assistantContextService = assistantContextService;
        this.assistantConfigService = assistantConfigService;
    }

    @GetMapping("/assistant/context")
    public AssistantContextDTO getContext() {
        return assistantContextService.buildContext();
    }

    @GetMapping("/assistant/config")
    public AssistantConfigDTO getConfig() {
        return assistantConfigService.getConfig();
    }
}