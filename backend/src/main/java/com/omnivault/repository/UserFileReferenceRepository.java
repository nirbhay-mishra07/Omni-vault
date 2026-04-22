package com.omnivault.repository;

import com.omnivault.model.UserFileReference;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserFileReferenceRepository extends JpaRepository<UserFileReference, String> {
    List<UserFileReference> findByUserIdOrderByUploadedAtDesc(String userId);
    Optional<UserFileReference> findByIdAndUserId(String id, String userId);
}
