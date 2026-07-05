from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from .. import auth, crud, schemas
from ..database import get_db

router = APIRouter()


@router.get("/me", response_model=schemas.StudentResponse)
def get_my_profile(current=Depends(auth.require_role("student")), db: Session = Depends(get_db)):
    student = current["user"]
    return student


@router.get("/attendance", response_model=List[schemas.AttendanceResponse])
def get_my_attendance(current=Depends(auth.require_role("student")), db: Session = Depends(get_db)):
    student = current["user"]
    records = db.query(crud.models.Attendance).filter(crud.models.Attendance.student_id == student.id).order_by(crud.models.Attendance.date.desc()).all()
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
