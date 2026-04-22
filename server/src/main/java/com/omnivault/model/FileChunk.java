package com.omnivault.model;

import jakarta.persistence.*;

@Entity
@Table(name = "file_chunks")
public class FileChunk {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "metadata_id", nullable = false)
    private FileMetadata fileMetadata;

    @Column(nullable = false)
    private int chunkIndex;

    @Column(nullable = false)
    private String storagePath;

    @Column(nullable = false)
    private String checksum; 

    @Column(nullable = false)
    private int chunkSize;

    public FileChunk() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public FileMetadata getFileMetadata() { return fileMetadata; }
    public void setFileMetadata(FileMetadata fileMetadata) { this.fileMetadata = fileMetadata; }
    public int getChunkIndex() { return chunkIndex; }
    public void setChunkIndex(int chunkIndex) { this.chunkIndex = chunkIndex; }
    public String getStoragePath() { return storagePath; }
    public void setStoragePath(String storagePath) { this.storagePath = storagePath; }
    public String getChecksum() { return checksum; }
    public void setChecksum(String checksum) { this.checksum = checksum; }
    public int getChunkSize() { return chunkSize; }
    public void setChunkSize(int chunkSize) { this.chunkSize = chunkSize; }
}
