package com.omnivault.service;

import com.omnivault.model.FileChunk;
import com.omnivault.model.FileMetadata;
import com.omnivault.model.User;
import com.omnivault.repository.FileChunkRepository;
import com.omnivault.repository.FileMetadataRepository;
import com.omnivault.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;
import java.util.zip.Deflater;
import java.util.zip.Inflater;

/**
 * FileService — implements the FULL upload & retrieval workflow:
 *
 * ══════════ UPLOAD FLOW ══════════
 * 1. ZSTD-like Compression (using Deflater — lossless, zero quality loss)
 * 2. Generate SHA-256 Hash (unique fingerprint)
 * 3. Deduplication Check (hash exists in DB?)
 *    ├─ YES → Skip upload, link user to existing reference
 *    └─ NO  → Continue...
 * 4. AES-256 Encryption (encrypt before storage)
 * 5. Split into Chunks (each chunk gets its own checksum)
 * 6. Store Chunks (local filesystem)
 * 7. Save Metadata in Database
 *
 * ══════════ RETRIEVAL FLOW ══════════
 * 1. Fetch Chunks from Storage
 * 2. Decrypt Chunks
 * 3. Reassemble Chunks in Order
 * 4. Verify Checksums + Final SHA-256
 * 5. Deliver Perfect Copy to User
 */
@Service
public class FileService {

    private final FileMetadataRepository fileRepo;
    private final FileChunkRepository chunkRepo;
    private final UserRepository userRepo;
    private final CryptoService crypto;

    @Value("${app.upload.dir}")
    private String uploadDir;

    @Value("${app.upload.chunk-size-bytes}")
    private int chunkSize;

    public FileService(FileMetadataRepository fileRepo, FileChunkRepository chunkRepo,
                       UserRepository userRepo, CryptoService crypto) {
        this.fileRepo = fileRepo;
        this.chunkRepo = chunkRepo;
        this.userRepo = userRepo;
        this.crypto = crypto;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  UPLOAD FLOW
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * Process a file upload through the full workflow pipeline.
     */
    @Transactional
    public Map<String, Object> processUpload(MultipartFile file, String userId) throws IOException {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        byte[] rawData = file.getBytes();
        String originalName = file.getOriginalFilename();
        String fileType = getExtension(originalName);

        // ──── STEP 1: Compression (Lossless, like ZSTD) ────────────────────
        byte[] compressed = compress(rawData);

        // ──── STEP 2: Generate SHA-256 Hash ─────────────────────────────────
        String sha256 = crypto.sha256(rawData);

        // ──── STEP 3: Deduplication Check ────────────────────────────────────
        Optional<FileMetadata> existing = fileRepo.findBySha256Hash(sha256);
        if (existing.isPresent()) {
            // File already exists → link user to existing reference
            FileMetadata dedup = new FileMetadata();
            dedup.setOriginalName(originalName);
            dedup.setFileType(fileType);
            dedup.setFileSize(rawData.length);
            dedup.setSha256Hash(sha256);
            dedup.setDeduplicated(true);
            dedup.setDeduplicatedFrom(existing.get().getId());
            dedup.setTotalChunks(existing.get().getTotalChunks());
            dedup.setUser(user);
            dedup.setTags(generateTags(originalName, fileType));
            dedup.setAiSummary(generateAiSummary(originalName, fileType, rawData.length));
            dedup = fileRepo.save(dedup);

            return toFileMap(dedup, true);
        }

        // ──── STEP 4: AES-256 Encryption ────────────────────────────────────
        byte[] encrypted = crypto.encrypt(compressed);

        // ──── STEP 5: Split into Chunks ──────────────────────────────────────
        List<byte[]> chunks = splitIntoChunks(encrypted);

        // ──── STEP 6: Store Chunks Locally ───────────────────────────────────
        Path storageDir = Paths.get(uploadDir, sha256);
        Files.createDirectories(storageDir);

        FileMetadata metadata = new FileMetadata();
        metadata.setOriginalName(originalName);
        metadata.setFileType(fileType);
        metadata.setFileSize(rawData.length);
        metadata.setSha256Hash(sha256);
        metadata.setDeduplicated(false);
        metadata.setTotalChunks(chunks.size());
        metadata.setUser(user);
        metadata.setTags(generateTags(originalName, fileType));
        metadata.setAiSummary(generateAiSummary(originalName, fileType, rawData.length));

        // ──── STEP 7: Save Metadata in Database ─────────────────────────────
        metadata = fileRepo.save(metadata);

        for (int i = 0; i < chunks.size(); i++) {
            byte[] chunkData = chunks.get(i);
            String chunkChecksum = crypto.sha256(chunkData);
            Path chunkPath = storageDir.resolve("chunk_" + i);
            Files.write(chunkPath, chunkData);

            FileChunk chunk = new FileChunk();
            chunk.setChunkIndex(i);
            chunk.setChecksum(chunkChecksum);
            chunk.setStoragePath(chunkPath.toString());
            chunk.setChunkSize(chunkData.length);
            chunk.setFileMetadata(metadata);
            chunkRepo.save(chunk);
        }

        // Update user storage usage
        user.setStorageUsed(user.getStorageUsed() + rawData.length / (1024.0 * 1024.0 * 1024.0));
        userRepo.save(user);

        return toFileMap(metadata, false);
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  RETRIEVAL FLOW
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * Download a file — full retrieval pipeline.
     */
    @Transactional
    public byte[] downloadFile(String fileId, String userId) throws IOException {
        FileMetadata metadata = fileRepo.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found"));

        // If deduplicated, fetch chunks from the original file
        String sourceFileId = metadata.isDeduplicated() ? metadata.getDeduplicatedFrom() : fileId;

        // ──── STEP 1: Fetch Chunks from Storage ──────────────────────────────
        List<FileChunk> chunks = chunkRepo.findByFileMetadataIdOrderByChunkIndexAsc(sourceFileId);

        // ──── STEP 2 & 3: Read + Verify Chunk Checksums ─────────────────────
        ByteArrayOutputStream encrypted = new ByteArrayOutputStream();
        for (FileChunk chunk : chunks) {
            byte[] chunkData = Files.readAllBytes(Paths.get(chunk.getStoragePath()));
            // Verify chunk checksum
            String computed = crypto.sha256(chunkData);
            if (!computed.equals(chunk.getChecksum())) {
                throw new RuntimeException("Chunk checksum mismatch for chunk " + chunk.getChunkIndex());
            }
            encrypted.write(chunkData);
        }

        // ──── STEP 4: Decrypt ────────────────────────────────────────────────
        byte[] decrypted = crypto.decrypt(encrypted.toByteArray());

        // ──── STEP 5: Decompress ─────────────────────────────────────────────
        byte[] original = decompress(decrypted);

        // ──── STEP 6: Verify Final SHA-256 ───────────────────────────────────
        String finalHash = crypto.sha256(original);
        if (!finalHash.equals(metadata.getSha256Hash())) {
            throw new RuntimeException("Final SHA-256 verification failed — file integrity compromised!");
        }

        // ──── STEP 7: Deliver Perfect Copy ───────────────────────────────────
        return original;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  CRUD OPERATIONS
    // ═══════════════════════════════════════════════════════════════════════════

    /** List all files for a user. */
    public List<Map<String, Object>> listFiles(String userId) {
        List<FileMetadata> files = fileRepo.findByUserIdOrderByUploadedAtDesc(userId);
        List<Map<String, Object>> result = new ArrayList<>();
        for (FileMetadata f : files) {
            result.add(toFileMap(f, f.isDeduplicated()));
        }
        return result;
    }

    /** Get single file metadata. */
    public Map<String, Object> getFile(String fileId) {
        FileMetadata f = fileRepo.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found"));
        return toFileMap(f, f.isDeduplicated());
    }

    /** Delete a file and its chunks. */
    @Transactional
    public void deleteFile(String fileId, String userId) throws IOException {
        FileMetadata f = fileRepo.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found"));

        if (!f.isDeduplicated()) {
            List<FileChunk> chunks = chunkRepo.findByFileMetadataIdOrderByChunkIndexAsc(fileId);
            for (FileChunk c : chunks) {
                Files.deleteIfExists(Paths.get(c.getStoragePath()));
            }
            // Delete chunk directory
            Path dir = Paths.get(uploadDir, f.getSha256Hash());
            if (Files.exists(dir)) {
                Files.deleteIfExists(dir);
            }
            chunkRepo.deleteByFileMetadataId(fileId);
        }

        // Update user storage
        User user = userRepo.findById(userId).orElse(null);
        if (user != null) {
            user.setStorageUsed(Math.max(0, user.getStorageUsed() - f.getFileSize() / (1024.0 * 1024.0 * 1024.0)));
            userRepo.save(user);
        }

        fileRepo.delete(f);
    }

    /** Toggle star status. */
    @Transactional
    public Map<String, Object> toggleStar(String fileId) {
        FileMetadata f = fileRepo.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found"));
        f.setStarred(!f.isStarred());
        f = fileRepo.save(f);
        return toFileMap(f, f.isDeduplicated());
    }

    /** Search files by keyword. */
    public List<Map<String, Object>> searchFiles(String userId, String query) {
        List<FileMetadata> results = fileRepo.searchByQuery(userId, query);
        List<Map<String, Object>> list = new ArrayList<>();
        for (FileMetadata f : results) {
            list.add(toFileMap(f, f.isDeduplicated()));
        }
        return list;
    }

    /** Get storage stats. */
    public Map<String, Object> getStorageStats(String userId) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        List<FileMetadata> files = fileRepo.findByUserIdOrderByUploadedAtDesc(userId);

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalFiles", files.size());
        stats.put("storageUsed", user.getStorageUsed());
        stats.put("storageTotal", user.getStorageTotal());
        stats.put("plan", user.getPlan());

        // Breakdown by type
        Map<String, Integer> byType = new LinkedHashMap<>();
        for (FileMetadata f : files) {
            byType.merge(f.getFileType(), 1, Integer::sum);
        }
        stats.put("byType", byType);

        return stats;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  HELPER METHODS
    // ═══════════════════════════════════════════════════════════════════════════

    /** Lossless compression using Deflater (similar to ZSTD — fast, zero quality loss). */
    private byte[] compress(byte[] data) {
        Deflater deflater = new Deflater(Deflater.BEST_SPEED);
        deflater.setInput(data);
        deflater.finish();

        ByteArrayOutputStream out = new ByteArrayOutputStream(data.length);
        byte[] buffer = new byte[8192];
        while (!deflater.finished()) {
            int count = deflater.deflate(buffer);
            out.write(buffer, 0, count);
        }
        deflater.end();
        return out.toByteArray();
    }

    /** Decompress data. */
    private byte[] decompress(byte[] data) {
        try {
            Inflater inflater = new Inflater();
            inflater.setInput(data);

            ByteArrayOutputStream out = new ByteArrayOutputStream(data.length * 2);
            byte[] buffer = new byte[8192];
            while (!inflater.finished()) {
                int count = inflater.inflate(buffer);
                out.write(buffer, 0, count);
            }
            inflater.end();
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Decompression failed", e);
        }
    }

    /** Split data into chunks of configured size. */
    private List<byte[]> splitIntoChunks(byte[] data) {
        List<byte[]> chunks = new ArrayList<>();
        int offset = 0;
        while (offset < data.length) {
            int end = Math.min(data.length, offset + chunkSize);
            chunks.add(Arrays.copyOfRange(data, offset, end));
            offset = end;
        }
        return chunks;
    }

    /** Get file extension from filename. */
    private String getExtension(String filename) {
        if (filename == null) return "bin";
        int dot = filename.lastIndexOf('.');
        return dot >= 0 ? filename.substring(dot + 1).toLowerCase() : "bin";
    }

    /** Generate AI-like tags from filename and type. */
    private List<String> generateTags(String name, String type) {
        List<String> tags = new ArrayList<>();
        tags.add(type);

        String lower = name.toLowerCase();
        // Auto-tagging based on filename keywords
        Map<String, String> keywords = Map.ofEntries(
                Map.entry("report", "report"), Map.entry("invoice", "finance"),
                Map.entry("photo", "photo"), Map.entry("image", "image"),
                Map.entry("video", "video"), Map.entry("presentation", "presentation"),
                Map.entry("design", "design"), Map.entry("diagram", "diagram"),
                Map.entry("doc", "document"), Map.entry("sheet", "spreadsheet"),
                Map.entry("receipt", "finance"), Map.entry("resume", "personal"),
                Map.entry("contract", "legal"), Map.entry("backup", "backup")
        );
        for (Map.Entry<String, String> entry : keywords.entrySet()) {
            if (lower.contains(entry.getKey())) tags.add(entry.getValue());
        }

        // Type-based tags
        switch (type) {
            case "pdf", "docx", "doc" -> tags.add("document");
            case "jpg", "jpeg", "png", "gif", "webp" -> tags.add("image");
            case "mp4", "mov", "avi" -> tags.add("video");
            case "mp3", "wav" -> tags.add("audio");
            case "zip", "rar", "tar" -> tags.add("archive");
            case "pptx", "ppt" -> tags.add("presentation");
            case "xlsx", "xls", "csv" -> tags.add("spreadsheet");
        }

        return new ArrayList<>(new LinkedHashSet<>(tags)); // deduplicate
    }

    /** Generate an AI-like summary from filename, type, and size. */
    private String generateAiSummary(String name, String type, long size) {
        String sizeStr = formatSize(size);
        return switch (type) {
            case "pdf" -> String.format("PDF document '%s' (%s). Contains text content ready for search indexing.", name, sizeStr);
            case "docx", "doc" -> String.format("Word document '%s' (%s). Document available for full-text search.", name, sizeStr);
            case "jpg", "jpeg", "png", "gif", "webp" -> String.format("Image file '%s' (%s). Visual content stored securely.", name, sizeStr);
            case "mp4", "mov", "avi" -> String.format("Video file '%s' (%s). Media content encrypted and chunked.", name, sizeStr);
            case "pptx", "ppt" -> String.format("Presentation '%s' (%s). Slide deck indexed for content search.", name, sizeStr);
            case "zip", "rar", "tar" -> String.format("Archive '%s' (%s). Compressed bundle stored with integrity verification.", name, sizeStr);
            default -> String.format("File '%s' (%s). Securely stored with SHA-256 verification.", name, sizeStr);
        };
    }

    private String formatSize(long bytes) {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return String.format("%.1f KB", bytes / 1024.0);
        if (bytes < 1024 * 1024 * 1024) return String.format("%.1f MB", bytes / (1024.0 * 1024));
        return String.format("%.1f GB", bytes / (1024.0 * 1024 * 1024));
    }

    /** Convert FileMetadata to frontend-compatible map. */
    private Map<String, Object> toFileMap(FileMetadata f, boolean deduped) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", f.getId());
        map.put("name", f.getOriginalName());
        map.put("type", f.getFileType());
        map.put("size", f.getFileSize());
        map.put("uploadedAt", f.getUploadedAt().toString());
        map.put("provider", f.getProvider());
        map.put("tags", f.getTags());
        map.put("aiSummary", f.getAiSummary());
        map.put("starred", f.isStarred());
        map.put("thumbnail", null);
        map.put("sha256", f.getSha256Hash());
        map.put("deduplicated", deduped);
        map.put("totalChunks", f.getTotalChunks());
        return map;
    }
}
