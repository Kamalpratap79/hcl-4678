package in.strikes.basicmockito.repository;

import in.strikes.basicmockito.entity.Student;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StudentRepository {

    Student save(Student student);
    Optional<Student> existsByEmail(String email);
    boolean deleteById(Long id);
}
