package com.omnivault.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Arrays;

/**
 * CryptoService — handles SHA-256 hashing and AES-256 encryption/decryption.
 *
 * Workflow steps covered:
 *   ✅ Generate SHA-256 Hash (Unique Fingerprint)
 *   ✅ AES-256 Encryption (Encrypt before storage)
 *   ✅ Verify Checksums + Final SHA-256
 */
@Service
public class CryptoService {

    private static final String AES_ALGORITHM = "AES/CBC/PKCS5Padding";
    private final SecretKeySpec aesKey;

    public CryptoService(@Value("${app.crypto.aes-key}") String keyHex) {
        byte[] keyBytes = keyHex.getBytes();
        // Use first 32 bytes (256 bits) for AES-256
        this.aesKey = new SecretKeySpec(Arrays.copyOf(keyBytes, 32), "AES");
    }

    // ── SHA-256 Hashing ──────────────────────────────────────────────────────

    /** Generate SHA-256 hash of raw data — used for file fingerprinting and chunk checksums. */
    public String sha256(byte[] data) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(data);
            return bytesToHex(hash);
        } catch (Exception e) {
            throw new RuntimeException("SHA-256 hashing failed", e);
        }
    }

    // ── AES-256 Encryption ───────────────────────────────────────────────────

    /**
     * Encrypt data with AES-256-CBC.
     * Returns: IV (16 bytes) + encrypted data (concatenated).
     */
    public byte[] encrypt(byte[] data) {
        try {
            Cipher cipher = Cipher.getInstance(AES_ALGORITHM);
            byte[] iv = new byte[16];
            new SecureRandom().nextBytes(iv);
            IvParameterSpec ivSpec = new IvParameterSpec(iv);

            cipher.init(Cipher.ENCRYPT_MODE, aesKey, ivSpec);
            byte[] encrypted = cipher.doFinal(data);

            // Prepend IV to encrypted data so we can decrypt later
            byte[] result = new byte[iv.length + encrypted.length];
            System.arraycopy(iv, 0, result, 0, iv.length);
            System.arraycopy(encrypted, 0, result, iv.length, encrypted.length);
            return result;
        } catch (Exception e) {
            throw new RuntimeException("AES encryption failed", e);
        }
    }

    /**
     * Decrypt data with AES-256-CBC.
     * Input: IV (first 16 bytes) + encrypted data.
     */
    public byte[] decrypt(byte[] data) {
        try {
            byte[] iv = Arrays.copyOfRange(data, 0, 16);
            byte[] encrypted = Arrays.copyOfRange(data, 16, data.length);

            Cipher cipher = Cipher.getInstance(AES_ALGORITHM);
            cipher.init(Cipher.DECRYPT_MODE, aesKey, new IvParameterSpec(iv));
            return cipher.doFinal(encrypted);
        } catch (Exception e) {
            throw new RuntimeException("AES decryption failed", e);
        }
    }

    // ── Utility ──────────────────────────────────────────────────────────────

    private String bytesToHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder();
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }
}
