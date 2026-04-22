package com.omnivault.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "omni")
public record OmniProperties(Crypto crypto, Storage storage) {

    public record Crypto(String aesKeyBase64) {
    }

    public record Storage(String type, int chunkSizeBytes, Local local, S3 s3) {
    }

    public record Local(String rootPath) {
    }

    public record S3(String bucket, String prefix, String region) {
    }
}
