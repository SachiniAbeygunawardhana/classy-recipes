package com.classycooking.cookingrecipes;

import org.junit.jupiter.api.Test;

import java.lang.reflect.Method;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class DatabaseUrlPostProcessorTest {

    @SuppressWarnings("unchecked")
    private static Map<String, Object> convert(String url) throws Exception {
        Method m = Class.forName("com.classycooking.cookingrecipes.config.DatabaseUrlPostProcessor")
                .getDeclaredMethod("toProperties", String.class);
        m.setAccessible(true);
        return (Map<String, Object>) m.invoke(null, url);
    }

    @Test
    void convertsNeonStyleUrl() throws Exception {
        Map<String, Object> p = convert(
                "postgresql://neondb_owner:p%40ss@ep-cool-1.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require");
        assertThat(p.get("spring.datasource.url"))
                .isEqualTo("jdbc:postgresql://ep-cool-1.ap-southeast-1.aws.neon.tech/neondb?sslmode=require");
        assertThat(p.get("spring.datasource.username")).isEqualTo("neondb_owner");
        assertThat(p.get("spring.datasource.password")).isEqualTo("p@ss");
    }

    @Test
    void addsSslAndKeepsPort() throws Exception {
        assertThat(convert("postgres://u:p@localhost:5433/db").get("spring.datasource.url"))
                .isEqualTo("jdbc:postgresql://localhost:5433/db?sslmode=require");
    }

    @Test
    void jdbcUrlIsUsedAsIs() throws Exception {
        assertThat(convert("jdbc:postgresql://h/db").get("spring.datasource.url")).isEqualTo("jdbc:postgresql://h/db");
    }
}
