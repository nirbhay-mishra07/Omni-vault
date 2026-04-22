package com.omnivault.storage;

import com.omnivault.config.OmniProperties;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

@Service
@ConditionalOnProperty(prefix = "omni.storage", name = "type", havingValue = "local", matchIfMissing = true)
public class LocalStorageService implements StorageService {

    private final Path rootPath;

    public LocalStorageService(OmniProperties properties) throws IOException {
        this.rootPath = Path.of(properties.storage().local().rootPath()).toAbsolutePath().normalize();
        Files.createDirectories(rootPath);
    }

    @Override
    public void store(String key, byte[] data) throws IOException {
        Path path = resolveSafePath(key);
        Files.createDirectories(path.getParent());
        Files.write(path, data);
    }

    @Override
    public byte[] read(String key) throws IOException {
        return Files.readAllBytes(resolveSafePath(key));
    }

    @Override
    public void delete(String key) throws IOException {
        Files.deleteIfExists(resolveSafePath(key));
    }

    private Path resolveSafePath(String key) {
        Path path = rootPath.resolve(key).normalize();
        if (!path.startsWith(rootPath)) {
            throw new IllegalArgumentException("Invalid storage key");
        }
        return path;
    }
}
