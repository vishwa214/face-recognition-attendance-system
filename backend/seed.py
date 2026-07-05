#!/usr/bin/env python3
"""
Seed script to create default users and test data for the Face Recognition Attendance System
"""
import sys
import os
from datetime import datetime, timedelta
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal, engine, Base
from app.models import Admin, Faculty, Student, Department, Subject, ClassSection, FacultyAssignment, Attendance
from app.auth import get_password_hash

def seed_database():
    # Create tables
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # Create default admin
        admin_email = "admin@example.com"
        admin_password = "admin123"

        if not db.query(Admin).filter(Admin.email == admin_email).first():
            admin = Admin(
                email=admin_email,
                name="System Administrator",
                hashed_password=get_password_hash(admin_password)
            )
            db.add(admin)
            print(f"✅ Created admin user: {admin_email} / {admin_password}")

        # Create default faculty
        faculty_email = "faculty@example.com"
        faculty_password = "faculty123"

        faculty = db.query(Faculty).filter(Faculty.email == faculty_email).first()
        if not faculty:
            faculty = Faculty(
                email=faculty_email,
                full_name="John Doe",
                hashed_password=get_password_hash(faculty_password),
                department="Computer Science"
            )
            db.add(faculty)
            db.flush()
            print(f"✅ Created faculty user: {faculty_email} / {faculty_password}")
        
        # Create multiple students
        students = []
        for i in range(1, 6):
            student_email = f"student{i}@example.com"
            student = db.query(Student).filter(Student.email == student_email).first()
            if not student:
                student = Student(
                    student_id=f"STU00{i}",
                    full_name=f"Student {i}",
                    email=student_email,
                    hashed_password=get_password_hash("student123"),
                    year="2nd",
                    section="A"
                )
                db.add(student)
                db.flush()
                students.append(student)
                print(f"✅ Created student: {student_email}")
            else:
                students.append(student)

        # Create department
        dept = db.query(Department).filter(Department.name == "Computer Science").first()
        if not dept:
            dept = Department(
                name="Computer Science",
                description="Department of Computer Science"
            )
            db.add(dept)
            db.flush()
            print(f"✅ Created department: Computer Science")

        # Create subjects
        subjects = []
        subject_data = [
            ("CS101", "Data Structures"),
            ("CS102", "Database Management"),
            ("CS103", "Web Development")
        ]
        for code, title in subject_data:
            subject = db.query(Subject).filter(Subject.code == code).first()
            if not subject:
                subject = Subject(
                    code=code,
                    title=title,
                    department_id=dept.id
                )
                db.add(subject)
                db.flush()
                subjects.append(subject)
                print(f"✅ Created subject: {code} - {title}")
            else:
                subjects.append(subject)

        # Create class sections
        class_section = db.query(ClassSection).filter(ClassSection.name == "2A").first()
        if not class_section:
            class_section = ClassSection(
                name="2A",
                year="2nd",
                section="A",
                department_id=dept.id
            )
            db.add(class_section)
            db.flush()
            print(f"✅ Created class section: 2A")

        # Create faculty assignments
        if subjects:
            assignment = db.query(FacultyAssignment).filter(
                FacultyAssignment.faculty_id == faculty.id,
                FacultyAssignment.subject_id == subjects[0].id
            ).first()
            if not assignment:
                assignment = FacultyAssignment(
                    faculty_id=faculty.id,
                    subject_id=subjects[0].id,
                    class_section_id=class_section.id
                )
                db.add(assignment)
                db.flush()
                print(f"✅ Created faculty assignment for {faculty.full_name}")

        # Create sample attendance records for the last 5 days
        if students and subjects:
            for day_offset in range(5):
                attendance_date = datetime.now() - timedelta(days=day_offset)
                for idx, student in enumerate(students[:3]):  # Mark first 3 students
                    existing = db.query(Attendance).filter(
                        Attendance.student_id == student.id,
                        Attendance.subject_id == subjects[0].id,
                        Attendance.date >= attendance_date.replace(hour=0, minute=0, second=0)
                    ).first()
                    if not existing:
                        status = "Present" if idx % 2 == 0 else "Present"  # All present for demo
                        attendance = Attendance(
                            student_id=student.id,
                            subject_id=subjects[0].id,
                            class_section_id=class_section.id,
                            faculty_id=faculty.id,
                            status=status,
                            remark="Auto-marked by face recognition",
                            date=attendance_date
                        )
                        db.add(attendance)
            db.flush()
            print(f"✅ Created sample attendance records")

        db.commit()
        print("\n" + "="*50)
        print("✅ Database seeded successfully!")
        print("="*50)
        print("\n📋 Default Credentials:")
        print("Admin:   admin@example.com / admin123")
        print("Faculty: faculty@example.com / faculty123")
        print("Student: student1@example.com / student123")
        print("\n📊 Test Data Created:")
        print(f"  - 5 Students (STU001-STU005)")
        print(f"  - 3 Subjects (CS101, CS102, CS103)")
        print(f"  - 1 Class Section (2A)")
        print(f"  - 1 Faculty Assignment")
        print(f"  - Sample Attendance Records (Last 5 days)")
        print("="*50)

    except Exception as e:
        print(f"❌ Error seeding database: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()