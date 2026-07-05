import base64
import json
from typing import List, Optional

import cv2
import numpy as np

try:
    import face_recognition
    FACE_RECOGNITION_AVAILABLE = True
except ImportError:
    FACE_RECOGNITION_AVAILABLE = False
    face_recognition = None


def _decode_image(base64_string: str) -> Optional[np.ndarray]:
    try:
        header, encoded = base64_string.split(",", 1) if "," in base64_string else (None, base64_string)
        data = base64.b64decode(encoded)
        image = np.frombuffer(data, dtype=np.uint8)
        return cv2.imdecode(image, cv2.IMREAD_COLOR)
    except Exception:
        return None


def _detect_face_template(frame: np.ndarray) -> Optional[np.ndarray]:
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    face_cascade = cv2.CascadeClassifier(
        cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
    )
    faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(80, 80))
    if len(faces) == 0:
        return None

    x, y, w, h = faces[0]
    face = gray[y : y + h, x : x + w]
    face = cv2.resize(face, (100, 100))
    face = face.astype(np.float32) / 255.0
    return face.flatten()


def _generate_face_encoding_from_frame(frame: np.ndarray) -> Optional[List[float]]:
    if FACE_RECOGNITION_AVAILABLE:
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        face_encodings = face_recognition.face_encodings(rgb_frame)
        if face_encodings:
            return face_encodings[0].tolist()

    return _detect_face_template(frame).tolist() if _detect_face_template(frame) is not None else None


def generate_face_encoding(images: List[str]) -> Optional[str]:
    encodings = []
    for encoded_image in images:
        frame = _decode_image(encoded_image)
        if frame is None:
            continue
        encoding = _generate_face_encoding_from_frame(frame)
        if encoding is not None:
            encodings.append(encoding)

    if not encodings:
        return None

    average_encoding = np.mean(np.array(encodings, dtype=np.float32), axis=0).tolist()
    return json.dumps(average_encoding)


def compare_encoding(known_encoding_json: str, unknown_encoding: List[float], threshold: float = 0.4) -> bool:
    known_encoding = np.array(json.loads(known_encoding_json), dtype=np.float32)
    unknown_encoding = np.array(unknown_encoding, dtype=np.float32)
    if known_encoding.shape != unknown_encoding.shape:
        return False

    if FACE_RECOGNITION_AVAILABLE:
        distance = np.linalg.norm(known_encoding - unknown_encoding)
        return distance <= threshold

    diff = np.mean(np.abs(known_encoding - unknown_encoding))
    return diff <= 0.12


def encoding_distance(known_encoding_json: str, unknown_encoding: List[float]) -> float:
    known_encoding = np.array(json.loads(known_encoding_json), dtype=np.float32)
    unknown_encoding = np.array(unknown_encoding, dtype=np.float32)
    if known_encoding.shape != unknown_encoding.shape:
        return float("inf")
    return float(np.linalg.norm(known_encoding - unknown_encoding))
