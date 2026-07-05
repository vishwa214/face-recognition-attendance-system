from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routers import auth, admin, faculty, student, attendance

try:
    from .routers import face
    FACE_ROUTER_AVAILABLE = True
except ImportError:
    FACE_ROUTER_AVAILABLE = False

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Face Recognition Attendance System API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(admin.router, prefix="/admin", tags=["Admin"])
app.include_router(faculty.router, prefix="/faculty", tags=["Faculty"])
app.include_router(student.router, prefix="/student", tags=["Student"])
app.include_router(attendance.router, prefix="/attendance", tags=["Attendance"])

if FACE_ROUTER_AVAILABLE:
    app.include_router(face.router, prefix="/face", tags=["Face Recognition"])

@app.get("/")
def root():
    return {"message": "Face Recognition Attendance API is running."}
