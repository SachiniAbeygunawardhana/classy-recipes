package com.classycooking.cookingrecipes;

import com.classycooking.cookingrecipes.auth.LoginRateLimiter;
import com.classycooking.cookingrecipes.recipe.RecipeRepository;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class PhotoAndLoginTest {

    @Autowired MockMvc mvc;
    @Autowired RecipeRepository repository;

    @BeforeEach
    void setUp() throws Exception {
        repository.deleteAll();
    }

    private void createRecipe() throws Exception {
        mvc.perform(post("/api/recipes").with(csrf()).with(owner()).contentType(MediaType.APPLICATION_JSON)
                        .content(RecipeApiTest.VALID))
                .andExpect(status().isCreated());
    }

    private static org.springframework.test.web.servlet.request.RequestPostProcessor owner() {
        return org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user("owner").roles("OWNER");
    }

    static byte[] png(int w, int h) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(w, h, BufferedImage.TYPE_INT_ARGB), "png", out);
        return out.toByteArray();
    }

    private long upload(byte[] bytes) throws Exception {
        MvcResult res = mvc.perform(multipart("/api/recipes/test-cake/photos")
                        .file(new MockMultipartFile("file", "p.png", "image/png", bytes)).with(csrf()).with(owner()))
                .andExpect(status().isCreated())
                .andReturn();
        return ((Number) JsonPath.read(res.getResponse().getContentAsString(), "$.id")).longValue();
    }

    @Test
    void ownerUploadsPhotosThatAreResizedServedAndShownAsCover() throws Exception {
        createRecipe();
        long first = upload(png(2400, 1200));
        long second = upload(png(300, 300));

        MvcResult full = mvc.perform(get("/api/photos/" + first))
                .andExpect(status().isOk())
                .andExpect(content().contentType("image/jpeg"))
                .andExpect(header().string("Cache-Control", containsString("max-age=31536000")))
                .andReturn();
        BufferedImage img = ImageIO.read(new java.io.ByteArrayInputStream(full.getResponse().getContentAsByteArray()));
        assertThat(img.getWidth()).isEqualTo(1600);

        mvc.perform(get("/api/photos/" + first + "/thumb")).andExpect(status().isOk());
        mvc.perform(get("/api/recipes/test-cake")).andExpect(jsonPath("$.photos", hasSize(2)));
        mvc.perform(get("/api/recipes")).andExpect(jsonPath("$[0].coverUrl").value("/api/photos/" + first + "/thumb"));

        mvc.perform(put("/api/recipes/test-cake/photos/order").with(csrf()).with(owner())
                        .contentType(MediaType.APPLICATION_JSON).content("[" + second + "," + first + "]"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(second));
        mvc.perform(get("/api/recipes")).andExpect(jsonPath("$[0].coverUrl").value("/api/photos/" + second + "/thumb"));

        mvc.perform(delete("/api/photos/" + second).with(csrf()).with(owner())).andExpect(status().isNoContent());
        mvc.perform(get("/api/recipes/test-cake")).andExpect(jsonPath("$.photos[*].id", contains((int) first)));
    }

    @Test
    void rejectsNonImagesSixthPhotoAndAnonymousUploads() throws Exception {
        createRecipe();
        mvc.perform(multipart("/api/recipes/test-cake/photos")
                        .file(new MockMultipartFile("file", "evil.jpg", "image/jpeg", "<script>alert(1)</script>".getBytes()))
                        .with(csrf()).with(owner()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail", containsString("JPEG or PNG")));

        mvc.perform(multipart("/api/recipes/test-cake/photos")
                        .file(new MockMultipartFile("file", "p.png", "image/png", png(10, 10))).with(csrf()))
                .andExpect(status().isUnauthorized());

        for (int i = 0; i < 5; i++) {
            upload(png(10, 10));
        }
        mvc.perform(multipart("/api/recipes/test-cake/photos")
                        .file(new MockMultipartFile("file", "p.png", "image/png", png(10, 10))).with(csrf()).with(owner()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail", containsString("at most 5")));
    }

    @Test
    void realLoginGivesSessionThatCanWriteAndLogoutEndsIt() throws Exception {
        MvcResult login = mvc.perform(post("/api/auth/login").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"owner\",\"password\":\"test-password\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.owner").value(true))
                .andExpect(cookie().exists("remember-me"))
                .andReturn();
        MockHttpSession session = (MockHttpSession) login.getRequest().getSession(false);

        mvc.perform(get("/api/auth/me").session(session)).andExpect(jsonPath("$.owner").value(true));
        mvc.perform(post("/api/recipes").session(session).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(RecipeApiTest.VALID))
                .andExpect(status().isCreated());

        mvc.perform(post("/api/auth/logout").session(session).with(csrf())).andExpect(status().isNoContent());
        assertThat(session.isInvalid()).isTrue();
    }

    @Test
    void loginIsRateLimitedPerIp() throws Exception {
        LoginRateLimiter limiter = new LoginRateLimiter();
        List<Integer> statuses = new java.util.ArrayList<>();
        for (int i = 0; i < 6; i++) {
            MockHttpServletRequest req = new MockHttpServletRequest("POST", "/api/auth/login");
            req.setRemoteAddr("10.0.0.1");
            MockHttpServletResponse res = new MockHttpServletResponse();
            limiter.doFilter(req, res, new MockFilterChain());
            statuses.add(res.getStatus());
        }
        assertThat(statuses).containsExactly(200, 200, 200, 200, 200, 429);
    }
}
