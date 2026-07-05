from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import crud, schemas, auth
from ..database import get_db

router = APIRouter()


@router.get("/assignments", response_model=List[schemas.FacultyAssignmentCreate])
def get_assignments(current=Depends(auth.require_role("faculty")), db: Session = Depends(get_db)):
    faculty = current["user"]
    return db.query(crud.models.FacultyAssignment).filter_by(faculty_id=faculty.id).all()


@router.post("/attendance", response_model=schemas.AttendanceResponse)
def mark_attendance(attendance: schemas.AttendanceCreate, current=Depends(auth.require_role("faculty")), db: Session = Depends(get_db)):
    return crud.mark_attendance(db, attendance)


@router.get("/reports", response_model=List[schemas.AttendanceResponse])
def get_faculty_reports(current=Depends(auth.require_role("faculty")), db: Session = Depends(get_db)):
    faculty = current["user"]
    records = db.query(crud.models.Attendance).filter(crud.models.Attendance.faculty_id == faculty.id).order_by(crud.models.Attendance.date.desc()).all()
    result = []
    for record in records:
        result.append({
            "id": record.id,
            "student_id": record.student.student_id,
            "student_name": record.student.full_name,
            "subject_id": record.subject_id,
            "class_section_id": record.class_section_id,
            "faculty_id": record.faculty_id,
            "status": record.status,
            "remark": record.remark,
            "date": record.date
        })
    return result
