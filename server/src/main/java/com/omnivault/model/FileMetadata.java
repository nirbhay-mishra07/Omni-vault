package com.omnivault.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "file_metadata")
public class FileMetadata {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String originalName;

    @Column(nullable = false)
    private long fileSize;

    @Column(nullable = false)
    private String fileType;

    @Column(nullable = false, length = 64)
    private String sha256Hash;

    private boolean isDeduplicated;
    private String deduplicatedFrom;
    private int totalChunks;
    private String provider = "OmniVault";

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private boolean starred = false;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "file_tags", joinColumns = @JoinColumn(name = "file_id"))
    @Column(name = "tag")
    private List<String> tags = new ArrayList<>();

    @Column(length = 1000)
    private String aiSummary;

    private LocalDateTime uploadedAt = LocalDateTime.now();

    public FileMetadata() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getOriginalName() { return originalName; }
    public void setOriginalName(String originalName) { this.originalName = originalName; }
    public long getFileSize() { return fileSize; }
    public void setFileSize(long fileSize) { this.fileSize = fileSize; }
    public String getFileType() { return fileType; }
    public void setFileType(String fileType) { this.fileType = fileType; }
    public String getSha256Hash() { return sha256Hash; }
    public void setSha256Hash(String sha256Hash) { this.sha256Hash = sha256Hash; }
    public boolean isDeduplicated() { return isDeduplicated; }
    public void setDeduplicated(boolean deduplicated) { isDeduplicated = deduplicated; }
    public String getDeduplicatedFrom() { return deduplicatedFrom; }
    public void setDeduplicatedFrom(String deduplicatedFrom) { this.deduplicatedFrom = deduplicatedFrom; }
    public int getTotalChunks() { return totalChunks; }
    public void setTotalChunks(int totalChunks) { this.totalChunks = totalChunks; }
    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public boolean isStarred() { return starred; }
    public void setStarred(boolean starred) { this.starred = starred; }
    public List<String> getTags() { return tags; }
    public void setTags(List<String> tags) { this.tags = tags; }
    public String getAiSummary() { return aiSummary; }
    public void setAiSummary(String aiSummary) { this.aiSummary = aiSummary; }
    public LocalDateTime getUploadedAt() { return uploadedAt; }
    public void setUploadedAt(LocalDateTime uploadedAt) { this.uploadedAt = uploadedAt; }
}
