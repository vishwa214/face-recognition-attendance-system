"""
Database Migration: Add Indexes for Performance Optimization
This script adds indexes to improve query performance on frequently accessed columns.
"""

# Migration up: Add indexes
migration_up = """
-- Student Indexes
CREATE INDEX idx_student_email ON student(email);
CREATE INDEX idx_student_branch ON student(branch);
CREATE INDEX idx_student_year ON student(year);
CREATE INDEX idx_student_created_at ON student(created_at DESC);

-- Faculty Indexes
CREATE INDEX idx_faculty_email ON faculty(email);
CREATE INDEX idx_faculty_department ON faculty(department);
CREATE INDEX idx_faculty_created_at ON faculty(created_at DESC);

-- Attendance Indexes
CREATE INDEX idx_attendance_student_id ON attendance(student_id);
CREATE INDEX idx_attendance_date ON attendance(attendance_date DESC);
CREATE INDEX idx_attendance_status ON attendance(status);
CREATE INDEX idx_attendance_composite ON attendance(student_id, attendance_date DESC);

-- Face Recognition Indexes
CREATE INDEX idx_face_student_id ON face_embeddings(student_id);
CREATE INDEX idx_face_created_at ON face_embeddings(created_at DESC);

-- Department/Subject/Class Indexes
CREATE INDEX idx_department_name ON department(name);
CREATE INDEX idx_subject_code ON subject(subject_code);
CREATE INDEX idx_subject_department ON subject(department_id);
CREATE INDEX idx_class_faculty_id ON class(faculty_id);

-- Composite indexes for common queries
CREATE INDEX idx_attendance_student_date_status ON attendance(student_id, attendance_date DESC, status);
CREATE INDEX idx_student_branch_year ON student(branch, year);
"""

# Migration down: Drop indexes
migration_down = """
-- Drop all created indexes
DROP INDEX IF EXISTS idx_student_email;
DROP INDEX IF EXISTS idx_student_branch;
DROP INDEX IF EXISTS idx_student_year;
DROP INDEX IF EXISTS idx_student_created_at;

DROP INDEX IF EXISTS idx_faculty_email;
DROP INDEX IF EXISTS idx_faculty_department;
DROP INDEX IF EXISTS idx_faculty_created_at;

DROP INDEX IF EXISTS idx_attendance_student_id;
DROP INDEX IF EXISTS idx_attendance_date;
DROP INDEX IF EXISTS idx_attendance_status;
DROP INDEX IF EXISTS idx_attendance_composite;

DROP INDEX IF EXISTS idx_face_student_id;
DROP INDEX IF EXISTS idx_face_created_at;

DROP INDEX IF EXISTS idx_department_name;
DROP INDEX IF EXISTS idx_subject_code;
DROP INDEX IF EXISTS idx_subject_department;
DROP INDEX IF EXISTS idx_class_faculty_id;

DROP INDEX IF EXISTS idx_attendance_student_date_status;
DROP INDEX IF EXISTS idx_student_branch_year;
"""

def run_migration(connection, direction='up'):
    """
    Run the migration to add or remove indexes.
    
    Args:
        connection: SQLAlchemy database connection
        direction: 'up' to add indexes, 'down' to remove them
    """
    cursor = connection.connection.cursor()
    
    try:
        sql = migration_up if direction == 'up' else migration_down
        
        # Split SQL statements and execute them individually
        statements = [s.strip() for s in sql.split(';') if s.strip()]
        
        for statement in statements:
            try:
                cursor.execute(statement)
                print(f"✓ Executed: {statement[:60]}...")
            except Exception as e:
                print(f"⚠ Warning on: {statement[:60]}...")
                print(f"  Error: {str(e)}")
        
        connection.connection.commit()
        print(f"\n✅ Migration {'up' if direction == 'up' else 'down'} completed successfully!")
        
    except Exception as e:
        connection.connection.rollback()
        print(f"❌ Migration failed: {str(e)}")
        raise
    finally:
        cursor.close()


# FastAPI endpoint to run migration
"""
# Add this to your backend/app/main.py or a migration route

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db, engine

migration_router = APIRouter(prefix="/migrations", tags=["migrations"])

@migration_router.post("/run/{direction}")
async def run_database_migration(direction: str, db: Session = Depends(get_db)):
    '''
    Run database migrations.
    direction: 'up' or 'down'
    '''
    if direction not in ['up', 'down']:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid direction")
    
    try:
        # Only allow migrations by admins
        # Add authentication check here
        
        run_migration(db, direction)
        
        return {
            "status": "success",
            "message": f"Migration {direction} completed",
            "direction": direction
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Migration failed: {str(e)}"
        )

# Include in main app
# app.include_router(migration_router)
"""

# Alembic-style migration files (alternative approach)
"""
# File: backend/alembic/versions/001_add_indexes.py

from alembic import op
import sqlalchemy as sa

def upgrade():
    # Add indexes
    op.create_index('idx_student_email', 'student', ['email'])
    op.create_index('idx_student_branch', 'student', ['branch'])
    op.create_index('idx_attendance_student_date_status', 'attendance', ['student_id', 'attendance_date', 'status'])

def downgrade():
    # Drop indexes
    op.drop_index('idx_student_email')
    op.drop_index('idx_student_branch')
    op.drop_index('idx_attendance_student_date_status')
"""

# Performance testing script
"""
# Test query performance before/after indexes

import time
from app.database import SessionLocal
from app.models import Attendance, Student
from sqlalchemy import func

db = SessionLocal()

# Test 1: Get attendance for a student
start = time.time()
for _ in range(100):
    db.query(Attendance).filter(Attendance.student_id == 1).all()
end = time.time()
print(f"Query 1 (100 iterations): {end - start:.4f}s")

# Test 2: Get attendance by date range
start = time.time()
for _ in range(100):
    db.query(Attendance).filter(
        Attendance.attendance_date >= '2024-01-01',
        Attendance.attendance_date <= '2024-12-31'
    ).all()
end = time.time()
print(f"Query 2 (100 iterations): {end - start:.4f}s")

# Test 3: Get students by branch
start = time.time()
for _ in range(100):
    db.query(Student).filter(Student.branch == 'CSE').all()
end = time.time()
print(f"Query 3 (100 iterations): {end - start:.4f}s")

db.close()
"""
