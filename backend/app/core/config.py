from pathlib import Path
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    PROJECT_NAME: str = "Face Recognition Attendance API"
    SECRET_KEY: str = "change-this-secret"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120
    DATABASE_URL: str = f"sqlite:///{BASE_DIR / 'attendance.db'}"

    class Config:
        env_file = BASE_DIR / ".env"


settings = Settings()
