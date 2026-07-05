from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from .. import crud, schemas, auth
from ..database import get_db

router = APIRouter()


@router.post("/token", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    try:
        user = crud.get_admin_by_email(db, form_data.username) or crud.get_faculty_by_email(db, form_data.username) or crud.get_student_by_email(db, form_data.username)
        
        if not user:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
        
        if not auth.verify_password(form_data.password, user.hashed_password if hasattr(user, 'hashed_password') else ""):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect password")
        
        role = "student" if hasattr(user, "student_id") else "faculty" if hasattr(user, "department") else "admin"
        access_token_expires = timedelta(minutes=auth.settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = auth.create_access_token(data={"sub": user.email, "role": role}, expires_delta=access_token_expires)
        return {"access_token": access_token, "token_type": "bearer", "role": role}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Login Error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Login error: {str(e)}")


@router.post("/register/student", response_model=schemas.StudentResponse)
def register_student(student: schemas.StudentCreate, db: Session = Depends(get_db)):
    existing = crud.get_student_by_email(db, student.email)
    if existing:
        raise HTTPException(status_code=400, detail="Student email already registered")
    return crud.create_student(db, student)


@router.post("/register/faculty", response_model=schemas.FacultyResponse)
def register_faculty(faculty: schemas.FacultyCreate, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    return crud.create_faculty(db, faculty)


@router.post("/register/admin", response_model=schemas.AdminResponse)
def register_admin(admin: schemas.AdminCreate, current=Depends(auth.require_role("admin")), db: Session = Depends(get_db)):
    return crud.create_admin(db, admin)
