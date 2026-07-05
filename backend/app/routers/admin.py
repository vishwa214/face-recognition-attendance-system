from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import crud, schemas, auth
from ..database import get_db

router = APIRouter()


@router.post("/student", response_model=schemas.StudentResponse)
def create_student(student: schemas.StudentCreate, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    existing = crud.get_student_by_email(db, student.email)
    if existing:
        raise HTTPException(status_code=400, detail="Student already exists")
    return crud.create_student(db, student)


@router.get("/students", response_model=List[schemas.StudentResponse])
def list_students(current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    return crud.get_students(db)


@router.post("/faculty", response_model=schemas.FacultyResponse)
def create_faculty(faculty: schemas.FacultyCreate, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    return crud.create_faculty(db, faculty)


@router.get("/faculty", response_model=List[schemas.FacultyResponse])
def list_faculty(current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    return crud.get_faculties(db)


@router.post("/department", response_model=schemas.DepartmentResponse)
def create_department(department: schemas.DepartmentCreate, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    return crud.create_department(db, department)


@router.post("/subject", response_model=schemas.SubjectResponse)
def create_subject(subject: schemas.SubjectCreate, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    return crud.create_subject(db, subject)


@router.post("/class", response_model=schemas.ClassSectionResponse)
def create_class_section(class_section: schemas.ClassSectionCreate, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    return crud.create_class_section(db, class_section)


@router.post("/assign", response_model=schemas.FacultyAssignmentCreate)
def assign_faculty(assignment: schemas.FacultyAssignmentCreate, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    return crud.assign_faculty(db, assignment)


@router.get("/departments", response_model=List[schemas.DepartmentResponse])
def list_departments(current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    return crud.list_departments(db)


@router.get("/subjects", response_model=List[schemas.SubjectResponse])
def list_subjects(current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    return crud.get_subjects(db)


@router.get("/classes", response_model=List[schemas.ClassSectionResponse])
def list_class_sections(current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    return crud.get_class_sections(db)


@router.get("/assignments", response_model=List[schemas.FacultyAssignmentCreate])
def list_assignments(current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    return crud.get_assignments(db)


@router.put("/student/{student_id}", response_model=schemas.StudentResponse)
def edit_student(student_id: int, student: schemas.StudentUpdate, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    updated = crud.update_student(db, student_id, student)
    if not updated:
        raise HTTPException(status_code=404, detail="Student not found")
    return updated


@router.delete("/student/{student_id}")
def remove_student(student_id: int, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    deleted = crud.delete_student(db, student_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Student not found")
    return {"detail": "Student deleted"}


@router.put("/faculty/{faculty_id}", response_model=schemas.FacultyResponse)
def edit_faculty(faculty_id: int, faculty: schemas.FacultyUpdate, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    updated = crud.update_faculty(db, faculty_id, faculty)
    if not updated:
        raise HTTPException(status_code=404, detail="Faculty not found")
    return updated


@router.delete("/faculty/{faculty_id}")
def remove_faculty(faculty_id: int, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    deleted = crud.delete_faculty(db, faculty_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Faculty not found")
    return {"detail": "Faculty deleted"}


@router.put("/department/{department_id}", response_model=schemas.DepartmentResponse)
def edit_department(department_id: int, department: schemas.DepartmentUpdate, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    updated = crud.update_department(db, department_id, department)
    if not updated:
        raise HTTPException(status_code=404, detail="Department not found")
    return updated


@router.delete("/department/{department_id}")
def remove_department(department_id: int, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    deleted = crud.delete_department(db, department_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Department not found")
    return {"detail": "Department deleted"}


@router.put("/subject/{subject_id}", response_model=schemas.SubjectResponse)
def edit_subject(subject_id: int, subject: schemas.SubjectUpdate, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    updated = crud.update_subject(db, subject_id, subject)
    if not updated:
        raise HTTPException(status_code=404, detail="Subject not found")
    return updated


@router.delete("/subject/{subject_id}")
def remove_subject(subject_id: int, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    deleted = crud.delete_subject(db, subject_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Subject not found")
    return {"detail": "Subject deleted"}


@router.put("/class/{class_id}", response_model=schemas.ClassSectionResponse)
def edit_class_section(class_id: int, class_section: schemas.ClassSectionUpdate, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    updated = crud.update_class_section(db, class_id, class_section)
    if not updated:
        raise HTTPException(status_code=404, detail="Class section not found")
    return updated


@router.delete("/class/{class_id}")
def remove_class_section(class_id: int, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    deleted = crud.delete_class_section(db, class_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Class section not found")
    return {"detail": "Class section deleted"}
