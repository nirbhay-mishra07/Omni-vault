package com.omnivault.util;

import com.github.luben.zstd.Zstd;

public final class CompressionUtil {

    private CompressionUtil() {
    }

    public static byte[] compress(byte[] data) {
        return Zstd.compress(data);
    }

    public static byte[] decompress(byte[] compressed, long originalSize) {
        byte[] result = Zstd.decompress(compressed, (int) originalSize);
        if (Zstd.isError(result)) {
            throw new IllegalStateException("ZSTD decompression failed");
        }
        return result;
    }
}
