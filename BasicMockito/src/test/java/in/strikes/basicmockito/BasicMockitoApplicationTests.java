package in.strikes.basicmockito;

import in.strikes.basicmockito.entity.Student;
import in.strikes.basicmockito.repository.StudentRepository;
import in.strikes.basicmockito.service.StudentService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.*;



@ExtendWith(MockitoExtension.class)
class BasicMockitoApplicationTests {

    @Mock
    StudentRepository studentRepository;
    @InjectMocks
    StudentService studentService;
    @Test
    void contextLoads() {
    }

    @Test
    public void testAddEmp(){
        Student student = new Student(200L,"Rahul","abc@gmail.com");
        assertEquals(200l,student.getId());
    }

    @Test
    public void testAddEmployee() {
        Student student = new Student(200L, "Rahul", "abc@gmail.com");
        when(studentRepository.save(student)).thenReturn(student);

        Student result = studentService.addStudent(student);
        assertNotNull(result);
        assertEquals("Rahul",result.getName());
        verify(studentRepository).save(student);
    }


}
