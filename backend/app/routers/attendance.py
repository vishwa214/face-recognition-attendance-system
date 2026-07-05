from datetime import date
from typing import List, Optional
from fastapi import APIRouter, Depends, Response
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from .. import auth, crud, schemas
from ..database import get_db
from ..services.report_service import make_excel_report

router = APIRouter()


@router.get("/report", response_model=List[schemas.AttendanceResponse])
def attendance_report(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    class_section_id: Optional[int] = None,
    subject_id: Optional[int] = None,
    student_id: Optional[int] = None,
    branch: Optional[str] = None,
    year: Optional[str] = None,
    section: Optional[str] = None,
    current=Depends(auth.require_role("admin")),
    db: Session = Depends(get_db),
):
    records = crud.get_attendance_report(
        db,
        start_date,
        end_date,
        class_section_id,
        subject_id,
        student_id,
        branch,
        year,
        section,
    )
    records = sorted(records, key=lambda x: x.date, reverse=True)
    result = []
    for record in records:
        result.append({
            "id": record.id,
            "student_id": record.student.student_id,
            "student_name": record.student.full_name,
            "branch": record.student.branch,
            "year": record.student.year,
            "section": record.student.section,
            "subject_id": record.subject_id,
            "subject_title": record.subject.title if record.subject else None,
            "class_section_id": record.class_section_id,
            "class_section_name": record.class_section.name if record.class_section else None,
            "faculty_id": record.faculty_id,
            "status": record.status,
            "remark": record.remark,
            "date": record.date,
        })
    return result


@router.get("/export")
def export_attendance_report(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    class_section_id: Optional[int] = None,
    subject_id: Optional[int] = None,
    student_id: Optional[int] = None,
    branch: Optional[str] = None,
    year: Optional[str] = None,
    section: Optional[str] = None,
    current=Depends(auth.require_role("admin")),
    db: Session = Depends(get_db),
):
    records = crud.get_attendance_report(
        db,
        start_date,
        end_date,
        class_section_id,
        subject_id,
        student_id,
        branch,
        year,
        section,
    )
    records = sorted(records, key=lambda x: x.date, reverse=True)
    columns = [
        "Student ID",
        "Student Name",
        "Branch",
        "Year",
        "Section",
        "Subject",
        "Class Section",
        "Status",
        "Remark",
        "Date",
    ]
    rows = []
    present_student_ids = set()
    for record in records:
        present_student_ids.add(record.student.student_id)
        rows.append([
            record.student.student_id,
            record.student.full_name,
            record.student.branch,
            record.student.year,
            record.student.section,
            record.subject.title if record.subject else None,
            record.class_section.name if record.class_section else None,
            record.status,
            record.remark,
            record.date.strftime("%Y-%m-%d %H:%M:%S") if record.date else None,
        ])

    student_query = db.query(crud.models.Student)
    if branch:
        student_query = student_query.filter(crud.models.Student.branch == branch)
    if year:
        student_query = student_query.filter(crud.models.Student.year == year)
    if section:
        student_query = student_query.filter(crud.models.Student.section == section)

    for student in student_query.all():
        if student.student_id not in present_student_ids:
            rows.append([
                student.student_id,
                student.full_name,
                student.branch,
                student.year,
                student.section,
                None,
                None,
                "Absent",
                "No present attendance record",
                None,
            ])

    content = make_excel_report(rows, columns)
    return Response(
        content,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=attendance_report.xlsx"},
    )
