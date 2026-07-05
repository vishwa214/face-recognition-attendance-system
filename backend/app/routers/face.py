import json
from typing import List
import numpy as np
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import auth, crud, schemas
from ..database import get_db
from ..services.face_service import compare_encoding, encoding_distance, generate_face_encoding

router = APIRouter()


def get_default_subject(db: Session) -> int:
    subject = db.query(crud.models.Subject).first()
    if subject:
        return subject.id
    default_subject = crud.create_subject(db, schemas.SubjectCreate(code="GEN101", title="General Attendance", department_id=None))
    return default_subject.id


def get_or_create_class_section(db: Session, branch: str, year_label: str) -> int:
    department = db.query(crud.models.Department).filter(crud.models.Department.name == branch).first()
    if not department:
        department = crud.create_department(db, schemas.DepartmentCreate(name=branch, description=f"Department {branch}"))

    if "-" in year_label:
        year_value, section_value = year_label.split("-", 1)
    else:
        year_value = year_label
        section_value = ""

    class_section = db.query(crud.models.ClassSection).filter(
        crud.models.ClassSection.name == year_label,
        crud.models.ClassSection.department_id == department.id
    ).first()
    if not class_section:
        class_section = crud.models.ClassSection(
            name=year_label,
            year=year_value,
            section=section_value,
            department_id=department.id
        )
        db.add(class_section)
        db.commit()
        db.refresh(class_section)

    return class_section.id


def enforce_student_branch_year(student, branch: str, year: str, db: Session):
    if not branch or not year:
        raise HTTPException(status_code=400, detail="Branch and year are required for face registration")
    if student.branch and student.year and (student.branch != branch or student.year != year):
        raise HTTPException(
            status_code=400,
            detail=f"Student already registered for branch {student.branch} year {student.year}. Register face with matching branch/year."
        )
    if student.branch != branch or student.year != year:
        student.branch = branch
        student.year = year
        db.commit()
        db.refresh(student)
    return student


@router.post("/register")
def register_student_face(request: schemas.FaceRegisterRequest, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    """Register/capture face encodings for a student from multiple images."""
    student = crud.get_student_by_student_id(db, request.student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    if not request.branch or not request.year:
        raise HTTPException(status_code=400, detail="Branch and year are required for face registration")

    student = enforce_student_branch_year(student, request.branch, request.year, db)

    if not request.images or len(request.images) < 5:
        raise HTTPException(status_code=400, detail="Minimum 5 images required for face registration (recommended 15-30 for better accuracy)")

    encoding_str = generate_face_encoding(request.images)
    if not encoding_str:
        raise HTTPException(status_code=400, detail="Could not generate encodings from provided images. Ensure faces are clear and centered.")

    crud.save_face_encoding(db, student.id, encoding_str)
    return {
        "student_id": request.student_id,
        "branch": student.branch,
        "year": student.year,
        "encodings_processed": len(request.images),
        "message": f"Face registered successfully for {student.branch} {student.year} with {len(request.images)} images"
    }


@router.post("/recognize")
def recognize_student(request: schemas.FaceRecognizeRequest, current=Depends(auth.require_role("faculty")), db: Session = Depends(get_db)):
    """Recognize a student face from a single image."""
    try:
        unknown_encoding_str = generate_face_encoding([request.image])
        if not unknown_encoding_str:
            return {"recognized": False, "message": "No face detected in image"}

        unknown_encoding = json.loads(unknown_encoding_str)

        if not request.branch or not request.year:
            return {"recognized": False, "message": "Branch and year are required for live attendance recognition"}

        all_encodings_db = crud.get_face_encodings(db)
        if not all_encodings_db:
            return {"recognized": False, "message": "No registered students found"}

        known_students = []
        known_encodings = []
        for encoding_record in all_encodings_db:
            student = encoding_record.student
            if not student:
                continue
            if student.branch != request.branch or student.year != request.year:
                continue
            try:
                known_encodings.append(encoding_record.encoding)
                known_students.append(student)
            except Exception:
                continue

        if not known_encodings:
            return {"recognized": False, "message": f"No registered student encodings found for branch {request.branch} and year {request.year}."}

        distances = [encoding_distance(enc, unknown_encoding) for enc in known_encodings]
        best_match_index = int(np.argmin(distances))
        best_distance = distances[best_match_index]
        best_match_encoding = known_encodings[best_match_index]
        
        # Use stricter threshold for accurate matching
        if compare_encoding(best_match_encoding, unknown_encoding, threshold=0.4):
            recognized_student = known_students[best_match_index]
            faculty = current["user"]
            subject_id = request.subject_id or get_default_subject(db)
            class_section_id = request.class_section_id or get_or_create_class_section(db, request.branch, request.year)
            attendance_record = schemas.AttendanceCreate(
                student_id=recognized_student.id,
                subject_id=subject_id,
                class_section_id=class_section_id,
                faculty_id=faculty.id,
                status="Present",
                remark=request.remark or f"Live attendance for {request.branch} {request.year}"
            )
            crud.mark_attendance(db, attendance_record)

            return {
                "recognized": True,
                "student_id": recognized_student.student_id,
                "full_name": recognized_student.full_name,
                "confidence": float(max(0.0, 1.0 - best_distance / 2.0)),
                "message": "Student recognized and attendance marked"
            }

        return {
            "recognized": False,
            "message": "Unknown person detected - face not matching registered students",
            "confidence": float(max(0.0, 1.0 - best_distance / 2.0))
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Recognition error: {str(e)}")


@router.get("/encodings")
def list_encodings(current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    """List all registered face encodings (admin only)."""
    encodings = crud.get_face_encodings(db)
    return [{
        "id": enc.id,
        "student_id": enc.student.student_id,
        "student_name": enc.student.full_name,
        "created_at": enc.created_at.isoformat() if enc.created_at else None
    } for enc in encodings]
