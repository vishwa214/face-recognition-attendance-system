# Face Recognition Attendance System

A full-stack prototype for a modern face-recognition attendance system with Admin, Faculty, and Student roles.

## Structure

- `frontend/` - React + Vite frontend with authentication screens and dashboards.
- `backend/` - FastAPI backend with JWT authentication, MySQL ORM models, and face recognition services.
- `ai/` - AI utilities for face capture and recognition using OpenCV and `face_recognition`.
- `database/` - SQL schema initialization script.

## Setup

### Backend

1. Create a Python virtual environment.
2. Install dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```
3. Configure `backend/.env` with your MySQL connection.
4. Initialize the database with `database/init.sql`.
5. Run the backend:
   ```bash
   uvicorn backend.app.main:app --reload --port 8000
   ```

### Frontend

1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Start the frontend:
   ```bash
   npm run dev
   ```

## Features

- Role-based authentication for Admin, Faculty, and Student.
- Admin CRUD for students, faculty, subjects, departments, classes, and assignments.
- Face registration endpoint that converts webcam images into face encodings.
- Faculty attendance endpoints for real-time marking and report retrieval.
- Student dashboard with attendance analytics and low-attendance alert logic.
- Export helpers for Excel/PDF reports.

## Notes

- The React frontend includes placeholder screens for live camera attendance and reports.
- The backend face recognition service accepts base64 image lists and generates averaged encodings.
- Customize environment variables in `backend/.env` before running the project.

## Next steps

- Add actual webcam integration in the frontend with `getUserMedia`.
- Extend the backend with fine-grained editing and deletion endpoints.
- Add anti-spoofing, blink detection, GPS validation, and notifications.
