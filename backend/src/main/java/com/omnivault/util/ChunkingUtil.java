package com.omnivault.util;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public final class ChunkingUtil {

    private ChunkingUtil() {
    }

    public static List<byte[]> split(byte[] data, int chunkSizeBytes) {
        if (chunkSizeBytes <= 0) {
            throw new IllegalArgumentException("Chunk size must be greater than zero");
        }

        List<byte[]> chunks = new ArrayList<>();
        for (int offset = 0; offset < data.length; offset += chunkSizeBytes) {
            int end = Math.min(data.length, offset + chunkSizeBytes);
            chunks.add(Arrays.copyOfRange(data, offset, end));
        }
        return chunks;
    }
}
