package com.classycooking.cookingrecipes;

import com.classycooking.cookingrecipes.auth.PasswordHashTool;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class CookingRecipesApplication {

	public static void main(String[] args) {
		// "java -jar app.jar hash-password" prints a bcrypt hash for ADMIN_PASSWORD_HASH and exits.
		if (args.length > 0 && "hash-password".equals(args[0])) {
			PasswordHashTool.run();
			return;
		}
		SpringApplication.run(CookingRecipesApplication.class, args);
	}

}
