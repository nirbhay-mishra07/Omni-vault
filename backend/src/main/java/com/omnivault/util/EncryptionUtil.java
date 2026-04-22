package com.omnivault.util;

import com.omnivault.config.OmniProperties;
import org.springframework.stereotype.Component;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;

@Component
public class EncryptionUtil {

    private static final String ALGORITHM = "AES/GCM/NoPadding";
    private static final int IV_SIZE = 12;
    private static final int TAG_BITS = 128;

    private final SecretKeySpec keySpec;
    private final SecureRandom secureRandom = new SecureRandom();

    public EncryptionUtil(OmniProperties properties) {
        byte[] key = Base64.getDecoder().decode(properties.crypto().aesKeyBase64());
        if (key.length != 32) {
            throw new IllegalArgumentException("omni.crypto.aes-key-base64 must decode to exactly 32 bytes");
        }
        this.keySpec = new SecretKeySpec(key, "AES");
    }

    public byte[] encrypt(byte[] data) {
        try {
            byte[] iv = new byte[IV_SIZE];
            secureRandom.nextBytes(iv);

            Cipher cipher = Cipher.getInstance(ALGORITHM);
            cipher.init(Cipher.ENCRYPT_MODE, keySpec, new GCMParameterSpec(TAG_BITS, iv));
            byte[] encrypted = cipher.doFinal(data);

            byte[] result = new byte[iv.length + encrypted.length];
            System.arraycopy(iv, 0, result, 0, iv.length);
            System.arraycopy(encrypted, 0, result, iv.length, encrypted.length);
            return result;
        } catch (Exception e) {
            throw new IllegalStateException("AES encryption failed", e);
        }
    }

    public byte[] decrypt(byte[] encryptedWithIv) {
        try {
            byte[] iv = Arrays.copyOfRange(encryptedWithIv, 0, IV_SIZE);
            byte[] encrypted = Arrays.copyOfRange(encryptedWithIv, IV_SIZE, encryptedWithIv.length);

            Cipher cipher = Cipher.getInstance(ALGORITHM);
            cipher.init(Cipher.DECRYPT_MODE, keySpec, new GCMParameterSpec(TAG_BITS, iv));
            return cipher.doFinal(encrypted);
        } catch (Exception e) {
            throw new IllegalStateException("AES decryption failed", e);
        }
    }
}
