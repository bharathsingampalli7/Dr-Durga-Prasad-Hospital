package com.durgaprasad.hospital.repository;

import com.durgaprasad.hospital.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, Long> {
    List<Department> findByActiveTrueOrderByDisplayOrderAsc();
    List<Department> findAllByOrderByDisplayOrderAsc();
    Optional<Department> findByCode(String code);
    boolean existsByCode(String code);
}
