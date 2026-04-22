package com.omnivault.storage;

import java.io.IOException;

public interface StorageService {
    void store(String key, byte[] data) throws IOException;
    byte[] read(String key) throws IOException;
    void delete(String key) throws IOException;
}
