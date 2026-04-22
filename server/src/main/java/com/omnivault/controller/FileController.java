package com.omnivault.controller;

import com.omnivault.service.FileService;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class FileController {

    private final FileService fileService;

    public FileController(FileService fileService) {
        this.fileService = fileService;
    }

    // ── Helper: extract user ID from JWT auth ────────────────────────────────
    private String userId(Authentication auth) {
        return (String) auth.getPrincipal();
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  FILE UPLOAD (matches frontend: POST /files/upload/chunk + /upload/complete)
    // ═══════════════════════════════════════════════════════════════════════════

    /**
     * POST /api/v1/files/upload/chunk
     * Accepts a file via multipart — processes through the full workflow.
     * (Simplified: frontend sends the whole file as a single chunk,
     *  backend handles the chunking, encryption, etc.)
     */
    @PostMapping("/files/upload/chunk")
    public ResponseEntity<?> uploadFile(@RequestParam("chunk") MultipartFile file,
                                        @RequestParam(value = "fileId", required = false) String fileId,
                                        Authentication auth) {
        try {
            Map<String, Object> result = fileService.processUpload(file, userId(auth));
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * POST /api/v1/files/upload/complete
     * Finalize upload — in our simplified flow, processing happens in the chunk endpoint.
     */
    @PostMapping("/files/upload/complete")
    public ResponseEntity<?> completeUpload(@RequestBody Map<String, String> body,
                                            Authentication auth) {
        String fileId = body.get("fileId");
        try {
            Map<String, Object> file = fileService.getFile(fileId);
            return ResponseEntity.ok(file);
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of("status", "completed"));
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  FILE CRUD
    // ═══════════════════════════════════════════════════════════════════════════

    /** GET /api/v1/files — list all user's files */
    @GetMapping("/files")
    public ResponseEntity<?> listFiles(Authentication auth) {
        List<Map<String, Object>> files = fileService.listFiles(userId(auth));
        return ResponseEntity.ok(files);
    }

    /** GET /api/v1/files/{id} — get single file metadata */
    @GetMapping("/files/{id}")
    public ResponseEntity<?> getFile(@PathVariable String id) {
        try {
            return ResponseEntity.ok(fileService.getFile(id));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    /** DELETE /api/v1/files/{id} */
    @DeleteMapping("/files/{id}")
    public ResponseEntity<?> deleteFile(@PathVariable String id, Authentication auth) {
        try {
            fileService.deleteFile(id, userId(auth));
            return ResponseEntity.ok(Map.of("message", "File deleted"));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    /** PUT /api/v1/files/{id}/star — toggle star */
    @PutMapping("/files/{id}/star")
    public ResponseEntity<?> toggleStar(@PathVariable String id) {
        return ResponseEntity.ok(fileService.toggleStar(id));
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  FILE DOWNLOAD (Full retrieval workflow)
    // ═══════════════════════════════════════════════════════════════════════════

    /** GET /api/v1/files/{id}/download — full retrieval pipeline */
    @GetMapping("/files/{id}/download")
    public ResponseEntity<byte[]> downloadFile(@PathVariable String id, Authentication auth) {
        try {
            byte[] data = fileService.downloadFile(id, userId(auth));
            Map<String, Object> meta = fileService.getFile(id);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDisposition(ContentDisposition.attachment()
                    .filename((String) meta.get("name"))
                    .build());

            return new ResponseEntity<>(data, headers, HttpStatus.OK);
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    //  SEARCH & STATS
    // ═══════════════════════════════════════════════════════════════════════════

    /** POST /api/v1/search — keyword search */
    @PostMapping("/search")
    public ResponseEntity<?> search(@RequestBody Map<String, String> body, Authentication auth) {
        String query = body.getOrDefault("query", "");
        List<Map<String, Object>> results = fileService.searchFiles(userId(auth), query);
        return ResponseEntity.ok(results);
    }

    /** GET /api/v1/storage/stats — usage statistics */
    @GetMapping("/storage/stats")
    public ResponseEntity<?> storageStats(Authentication auth) {
        return ResponseEntity.ok(fileService.getStorageStats(userId(auth)));
    }
}
