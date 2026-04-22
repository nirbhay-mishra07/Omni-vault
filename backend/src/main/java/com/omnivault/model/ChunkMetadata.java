package com.omnivault.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "chunk_metadata")
public class ChunkMetadata {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private FileMetadata fileMetadata;

    @Column(nullable = false)
    private int chunkIndex;

    @Column(nullable = false)
    private String storageKey;

    @Column(nullable = false, length = 64)
    private String checksum;

    @Column(nullable = false)
    private int sizeBytes;
}
