from datetime import datetime
from sqlalchemy import func
from sqlalchemy.orm import Session
from . import models, schemas, auth


def get_admin_by_email(db: Session, email: str):
    return db.query(models.Admin).filter(models.Admin.email == email).first()


def create_admin(db: Session, admin: schemas.AdminCreate):
    hashed_password = auth.get_password_hash(admin.password)
    db_admin = models.Admin(email=admin.email, name=admin.full_name, hashed_password=hashed_password)
    db.add(db_admin)
    db.commit()
    db.refresh(db_admin)
    return db_admin


def get_faculty_by_email(db: Session, email: str):
    return db.query(models.Faculty).filter(models.Faculty.email == email).first()


def create_faculty(db: Session, faculty: schemas.FacultyCreate):
    hashed_password = auth.get_password_hash(faculty.password)
    db_faculty = models.Faculty(email=faculty.email, full_name=faculty.full_name, hashed_password=hashed_password, department=faculty.department)
    db.add(db_faculty)
    db.commit()
    db.refresh(db_faculty)
    return db_faculty


def get_student_by_email(db: Session, email: str):
    return db.query(models.Student).filter(models.Student.email == email).first()


def get_student_by_student_id(db: Session, student_id: str):
    return db.query(models.Student).filter(models.Student.student_id == student_id).first()


def get_student_by_id(db: Session, student_id: int):
    return db.query(models.Student).filter(models.Student.id == student_id).first()


def update_student(db: Session, student_id: int, updates: schemas.StudentUpdate):
    student = get_student_by_id(db, student_id)
    if not student:
        return None
    if updates.full_name is not None:
        student.full_name = updates.full_name
    if updates.email is not None:
        student.email = updates.email
    if updates.password is not None:
        student.hashed_password = auth.get_password_hash(updates.password)
    if updates.phone_number is not None:
        student.phone_number = updates.phone_number
    if updates.branch is not None:
        student.branch = updates.branch
    if updates.year is not None:
        student.year = updates.year
    if updates.section is not None:
        student.section = updates.section
    if updates.profile_image is not None:
        student.profile_image = updates.profile_image
    db.commit()
    db.refresh(student)
    return student


def delete_student(db: Session, student_id: int):
    student = get_student_by_id(db, student_id)
    if not student:
        return None
    db.query(models.Attendance).filter(models.Attendance.student_id == student_id).delete(synchronize_session=False)
    db.query(models.FaceEncoding).filter(models.FaceEncoding.student_id == student_id).delete(synchronize_session=False)
    db.delete(student)
    db.commit()
    return student


def get_faculty_by_id(db: Session, faculty_id: int):
    return db.query(models.Faculty).filter(models.Faculty.id == faculty_id).first()


def update_faculty(db: Session, faculty_id: int, updates: schemas.FacultyUpdate):
    faculty = get_faculty_by_id(db, faculty_id)
    if not faculty:
        return None
    if updates.full_name is not None:
        faculty.full_name = updates.full_name
    if updates.email is not None:
        faculty.email = updates.email
    if updates.password is not None:
        faculty.hashed_password = auth.get_password_hash(updates.password)
    if updates.department is not None:
        faculty.department = updates.department
    db.commit()
    db.refresh(faculty)
    return faculty


def delete_faculty(db: Session, faculty_id: int):
    faculty = get_faculty_by_id(db, faculty_id)
    if not faculty:
        return None
    db.delete(faculty)
    db.commit()
    return faculty


def get_subject_by_id(db: Session, subject_id: int):
    return db.query(models.Subject).filter(models.Subject.id == subject_id).first()


def update_subject(db: Session, subject_id: int, updates: schemas.SubjectUpdate):
    subject = get_subject_by_id(db, subject_id)
    if not subject:
        return None
    if updates.code is not None:
        subject.code = updates.code
    if updates.title is not None:
        subject.title = updates.title
    if updates.department_id is not None:
        subject.department_id = updates.department_id
    db.commit()
    db.refresh(subject)
    return subject


def delete_subject(db: Session, subject_id: int):
    subject = get_subject_by_id(db, subject_id)
    if not subject:
        return None
    db.delete(subject)
    db.commit()
    return subject


def get_department_by_id(db: Session, department_id: int):
    return db.query(models.Department).filter(models.Department.id == department_id).first()


def list_departments(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Department).offset(skip).limit(limit).all()


def update_department(db: Session, department_id: int, updates: schemas.DepartmentUpdate):
    department = get_department_by_id(db, department_id)
    if not department:
        return None
    if updates.name is not None:
        department.name = updates.name
    if updates.description is not None:
        department.description = updates.description
    db.commit()
    db.refresh(department)
    return department


def delete_department(db: Session, department_id: int):
    department = get_department_by_id(db, department_id)
    if not department:
        return None
    db.delete(department)
    db.commit()
    return department


def get_class_section_by_id(db: Session, class_id: int):
    return db.query(models.ClassSection).filter(models.ClassSection.id == class_id).first()


def list_class_sections(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.ClassSection).offset(skip).limit(limit).all()


def update_class_section(db: Session, class_id: int, updates: schemas.ClassSectionUpdate):
    class_section = get_class_section_by_id(db, class_id)
    if not class_section:
        return None
    if updates.name is not None:
        class_section.name = updates.name
    if updates.year is not None:
        class_section.year = updates.year
    if updates.section is not None:
        class_section.section = updates.section
    if updates.department_id is not None:
        class_section.department_id = updates.department_id
    db.commit()
    db.refresh(class_section)
    return class_section


def delete_class_section(db: Session, class_id: int):
    class_section = get_class_section_by_id(db, class_id)
    if not class_section:
        return None
    db.delete(class_section)
    db.commit()
    return class_section


def get_assignments(db: Session, faculty_id: int = None):
    query = db.query(models.FacultyAssignment)
    if faculty_id is not None:
        query = query.filter(models.FacultyAssignment.faculty_id == faculty_id)
    return query.all()


def get_face_encodings(db: Session):
    return db.query(models.FaceEncoding).all()


def create_student(db: Session, student: schemas.StudentCreate):
    hashed_password = auth.get_password_hash(student.password)
    db_student = models.Student(
        student_id=student.student_id,
        full_name=student.full_name,
        email=student.email,
        hashed_password=hashed_password,
        phone_number=student.phone_number,
        branch=student.branch,
        year=student.year,
        section=student.section,
        profile_image=student.profile_image,
    )
    db.add(db_student)
    db.commit()
    db.refresh(db_student)
    return db_student


def get_student(db: Session, student_id: int):
    return db.query(models.Student).filter(models.Student.id == student_id).first()


def get_students(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Student).offset(skip).limit(limit).all()


def get_faculties(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Faculty).offset(skip).limit(limit).all()


def get_subjects(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Subject).offset(skip).limit(limit).all()


def get_class_sections(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.ClassSection).offset(skip).limit(limit).all()


def create_department(db: Session, department: schemas.DepartmentCreate):
    db_department = models.Department(name=department.name, description=department.description)
    db.add(db_department)
    db.commit()
    db.refresh(db_department)
    return db_department


def create_subject(db: Session, subject: schemas.SubjectCreate):
    db_subject = models.Subject(code=subject.code, title=subject.title, department_id=subject.department_id)
    db.add(db_subject)
    db.commit()
    db.refresh(db_subject)
    return db_subject


def create_class_section(db: Session, class_section: schemas.ClassSectionCreate):
    db_class = models.ClassSection(
        name=class_section.name,
        year=class_section.year,
        section=class_section.section,
        department_id=class_section.department_id,
    )
    db.add(db_class)
    db.commit()
    db.refresh(db_class)
    return db_class


def assign_faculty(db: Session, assignment: schemas.FacultyAssignmentCreate):
    db_assignment = models.FacultyAssignment(
        faculty_id=assignment.faculty_id,
        subject_id=assignment.subject_id,
        class_section_id=assignment.class_section_id,
    )
    db.add(db_assignment)
    db.commit()
    db.refresh(db_assignment)
    return db_assignment


def save_face_encoding(db: Session, student_id: int, encoding: str):
    record = db.query(models.FaceEncoding).filter(models.FaceEncoding.student_id == student_id).first()
    if record:
        record.encoding = encoding
        db.commit()
        db.refresh(record)
        return record
    db_record = models.FaceEncoding(student_id=student_id, encoding=encoding)
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    return db_record


def mark_attendance(db: Session, attendance: schemas.AttendanceCreate):
    attendance_date = attendance.date.date() if attendance.date else datetime.utcnow().date()
    existing = db.query(models.Attendance).filter(
        models.Attendance.student_id == attendance.student_id,
        models.Attendance.subject_id == attendance.subject_id,
        func.date(models.Attendance.date) == attendance_date,
    ).first()
    if existing:
        return existing
    db_record = models.Attendance(
        student_id=attendance.student_id,
        subject_id=attendance.subject_id,
        class_section_id=attendance.class_section_id,
        faculty_id=attendance.faculty_id,
        status=attendance.status,
        remark=attendance.remark,
        date=attendance.date or datetime.utcnow(),
    )
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    return db_record


def get_attendance_report(db: Session, start_date=None, end_date=None, class_section_id=None, subject_id=None, student_id=None, branch=None, year=None, section=None):
    query = db.query(models.Attendance).join(models.Student)
    if start_date:
        query = query.filter(models.Attendance.date >= datetime.combine(start_date, datetime.min.time()))
    if end_date:
        query = query.filter(models.Attendance.date <= datetime.combine(end_date, datetime.max.time()))
    if class_section_id:
        query = query.filter(models.Attendance.class_section_id == class_section_id)
    if subject_id:
        query = query.filter(models.Attendance.subject_id == subject_id)
    if student_id:
        query = query.filter(models.Attendance.student_id == student_id)
    if branch:
        query = query.filter(models.Student.branch == branch)
    if year:
        query = query.filter(models.Student.year == year)
    if section:
        query = query.filter(models.Student.section == section)
    return query.all()
