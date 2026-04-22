package com.omnivault.storage;

import com.omnivault.config.OmniProperties;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;

@Service
@ConditionalOnProperty(prefix = "omni.storage", name = "type", havingValue = "s3")
public class S3StorageService implements StorageService {

    private final S3Client s3Client;
    private final String bucket;
    private final String prefix;

    public S3StorageService(OmniProperties properties) {
        this.bucket = properties.storage().s3().bucket();
        this.prefix = trimSlashes(properties.storage().s3().prefix());
        this.s3Client = S3Client.builder()
                .region(Region.of(properties.storage().s3().region()))
                .build();
    }

    @Override
    public void store(String key, byte[] data) {
        s3Client.putObject(PutObjectRequest.builder()
                .bucket(bucket)
                .key(fullKey(key))
                .build(), RequestBody.fromBytes(data));
    }

    @Override
    public byte[] read(String key) throws IOException {
        return s3Client.getObject(GetObjectRequest.builder()
                .bucket(bucket)
                .key(fullKey(key))
                .build()).readAllBytes();
    }

    @Override
    public void delete(String key) {
        s3Client.deleteObject(DeleteObjectRequest.builder()
                .bucket(bucket)
                .key(fullKey(key))
                .build());
    }

    private String fullKey(String key) {
        return prefix.isBlank() ? key : prefix + "/" + key;
    }

    private String trimSlashes(String value) {
        if (value == null) {
            return "";
        }
        return value.replaceAll("^/+", "").replaceAll("/+$", "");
    }
}
