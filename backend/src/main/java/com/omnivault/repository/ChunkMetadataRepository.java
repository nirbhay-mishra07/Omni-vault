package com.omnivault.repository;

import com.omnivault.model.ChunkMetadata;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChunkMetadataRepository extends JpaRepository<ChunkMetadata, Long> {
    List<ChunkMetadata> findByFileMetadataIdOrderByChunkIndexAsc(String fileMetadataId);
}
