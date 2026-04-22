package com.omnivault.repository;

import com.omnivault.model.FileMetadata;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface FileMetadataRepository extends JpaRepository<FileMetadata, String> {
    List<FileMetadata> findByUserIdOrderByUploadedAtDesc(String userId);
    Optional<FileMetadata> findBySha256Hash(String hash);

    @Query("SELECT f FROM FileMetadata f WHERE f.user.id = :userId AND " +
           "(LOWER(f.originalName) LIKE LOWER(CONCAT('%',:q,'%')) OR " +
           "LOWER(f.aiSummary) LIKE LOWER(CONCAT('%',:q,'%')))")
    List<FileMetadata> searchByQuery(String userId, String q);
}
