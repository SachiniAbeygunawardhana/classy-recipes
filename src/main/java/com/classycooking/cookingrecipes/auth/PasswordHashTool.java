package com.classycooking.cookingrecipes.auth;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.io.Console;
import java.util.Arrays;

/**
 * Asks for a password twice (typing is hidden) and prints its bcrypt hash.
 * The password itself is never printed or stored.
 */
public final class PasswordHashTool {

    static final int MIN_LENGTH = 10;

    private PasswordHashTool() {
    }

    public static void run() {
        Console console = System.console();
        if (console == null) {
            System.err.println("Run this in a terminal window (PowerShell, Command Prompt or Terminal).");
            System.exit(1);
        }
        char[] first = console.readPassword("New owner password (min %d characters): ", MIN_LENGTH);
        char[] second = console.readPassword("Type it again: ");
        try {
            if (first == null || first.length < MIN_LENGTH) {
                System.err.println("Too short. Use at least " + MIN_LENGTH + " characters.");
                System.exit(1);
            }
            if (!Arrays.equals(first, second)) {
                System.err.println("The two passwords don't match.");
                System.exit(1);
            }
            String hash = new BCryptPasswordEncoder(12).encode(new String(first));
            System.out.println();
            System.out.println("ADMIN_PASSWORD_HASH (copy everything on the next line):");
            System.out.println(hash);
        } finally {
            if (first != null) Arrays.fill(first, ' ');
            if (second != null) Arrays.fill(second, ' ');
        }
    }
}
