package com.omnivault.model;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Entity
@Table(name = "file_metadata")
public class FileMetadata {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false, length = 64)
    private String originalHash;

    @Column(nullable = false, unique = true, length = 64)
    private String compressedHash;

    @Column(nullable = false)
    private long originalSize;

    @Column(nullable = false)
    private long compressedSize;

    @Column(nullable = false)
    private long encryptedSize;

    @Column(nullable = false)
    private int chunkSizeBytes;

    @Column(nullable = false)
    private int chunkCount;

    @Column(nullable = false)
    private Instant createdAt;

    @OneToMany(mappedBy = "fileMetadata", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<ChunkMetadata> chunks = new ArrayList<>();

    @PrePersist
    void prePersist() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public void addChunk(ChunkMetadata chunk) {
        chunk.setFileMetadata(this);
        chunks.add(chunk);
    }
}
