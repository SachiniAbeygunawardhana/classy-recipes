package com.classycooking.cookingrecipes.web;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Health check and keep-awake target. Deliberately never touches the database,
 * so frequent pings keep the Render instance awake while Neon can still suspend.
 */
@RestController
public class PingController {

    @GetMapping("/api/ping")
    public String ping() {
        return "ok";
    }
}
