from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr


class Token(BaseModel):
    access_token: str
    token_type: str
    role: str


class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None


class UserBase(BaseModel):
    email: EmailStr
    full_name: str


class AdminCreate(UserBase):
    password: str


class FacultyCreate(UserBase):
    password: str
    department: Optional[str] = None


class StudentCreate(BaseModel):
    student_id: str
    full_name: str
    email: EmailStr
    password: str
    phone_number: Optional[str] = None
    branch: Optional[str] = None
    year: Optional[str] = None
    section: Optional[str] = None
    profile_image: Optional[str] = None


class StudentUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    phone_number: Optional[str] = None
    branch: Optional[str] = None
    year: Optional[str] = None
    section: Optional[str] = None
    profile_image: Optional[str] = None
class FacultyUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    department: Optional[str] = None
class SubjectUpdate(BaseModel):
    code: Optional[str] = None
    title: Optional[str] = None
    department_id: Optional[int] = None
class DepartmentUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
class ClassSectionUpdate(BaseModel):
    name: Optional[str] = None
    year: Optional[str] = None
    section: Optional[str] = None
    department_id: Optional[int] = None
class FaceRegisterRequest(BaseModel):
    student_id: str
    branch: str
    year: str
    images: List[str]


class FaceRecognizeRequest(BaseModel):
    image: str
    branch: str
    year: str
    subject_id: Optional[int] = None
    class_section_id: Optional[int] = None
    remark: Optional[str] = None


class DepartmentCreate(BaseModel):
    name: str
    description: Optional[str] = None


class SubjectCreate(BaseModel):
    code: str
    title: str
    department_id: Optional[int] = None


class ClassSectionCreate(BaseModel):
    name: str
    year: str
    section: str
    department_id: Optional[int] = None


class FacultyAssignmentCreate(BaseModel):
    faculty_id: int
    subject_id: int
    class_section_id: int


class AttendanceCreate(BaseModel):
    student_id: int
    subject_id: int
    class_section_id: int
    faculty_id: int
    status: str
    remark: Optional[str] = None
    date: Optional[datetime] = None


class FaceEncodingCreate(BaseModel):
    student_id: int
    encoding: str


class AdminResponse(UserBase):
    id: int
    is_active: bool

    class Config:
        from_attributes = True


class FacultyResponse(UserBase):
    id: int
    department: Optional[str] = None
    is_active: bool

    class Config:
        from_attributes = True


class StudentResponse(BaseModel):
    id: int
    student_id: str
    full_name: str
    email: EmailStr
    phone_number: Optional[str] = None
    branch: Optional[str] = None
    year: Optional[str] = None
    section: Optional[str] = None
    profile_image: Optional[str] = None
    is_active: bool

    class Config:
        from_attributes = True


class SubjectResponse(SubjectCreate):
    id: int

    class Config:
        from_attributes = True


class DepartmentResponse(DepartmentCreate):
    id: int

    class Config:
        from_attributes = True


class ClassSectionResponse(ClassSectionCreate):
    id: int

    class Config:
        from_attributes = True


class AttendanceResponse(BaseModel):
    id: int
    student_id: str
    student_name: str
    branch: Optional[str] = None
    year: Optional[str] = None
    section: Optional[str] = None
    subject_id: int
    subject_title: Optional[str] = None
    class_section_id: int
    class_section_name: Optional[str] = None
    faculty_id: int
    status: str
    remark: Optional[str] = None
    date: datetime

    class Config:
        from_attributes = True
