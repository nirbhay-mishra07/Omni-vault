package com.omnivault.repository;

import com.omnivault.model.FileChunk;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FileChunkRepository extends JpaRepository<FileChunk, String> {
    List<FileChunk> findByFileMetadataIdOrderByChunkIndexAsc(String fileId);
    void deleteByFileMetadataId(String fileId);
}
