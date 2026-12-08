package in.strikes.basicmockito.service;

import in.strikes.basicmockito.entity.Student;
import in.strikes.basicmockito.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository){
        this.studentRepository = studentRepository;
    }

    public Student saveStudent(Student student){
        return studentRepository.save(student);
    }

    public Optional<Student> existsByEmail(String email){
        return studentRepository.existsByEmail(email);
    }

    public Student addStudent(Student student){
        return studentRepository.save(student);
    }

    public boolean deleteById(Long id){
        return studentRepository.deleteById(id);
    }
}
