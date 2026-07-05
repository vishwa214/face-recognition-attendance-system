import cv2
import face_recognition
import json
from pathlib import Path


def load_encodings(directory='encodings'):
    known_encodings = []
    known_ids = []
    path = Path(directory)
    if not path.exists():
        return known_encodings, known_ids
    for file in path.glob('*.json'):
        data = json.loads(file.read_text())
        known_encodings.append(data['encoding'])
        known_ids.append(data['student_id'])
    return known_encodings, known_ids


def recognize_live(known_encodings, known_ids, threshold=0.55):
    video_capture = cv2.VideoCapture(0)
    while True:
        ret, frame = video_capture.read()
        if not ret:
            break
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        face_locations = face_recognition.face_locations(rgb_frame)
        face_encodings = face_recognition.face_encodings(rgb_frame, face_locations)

        for (top, right, bottom, left), face_encoding in zip(face_locations, face_encodings):
            matches = face_recognition.compare_faces(known_encodings, face_encoding, tolerance=threshold)
            name = 'Unknown Person'
            if True in matches:
                first_match_index = matches.index(True)
                name = known_ids[first_match_index]
            cv2.rectangle(frame, (left, top), (right, bottom), (0, 255, 0), 2)
            cv2.putText(frame, name, (left, top - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)

        cv2.imshow('Live Face Recognition', frame)
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    video_capture.release()
    cv2.destroyAllWindows()


if __name__ == '__main__':
    known_encodings, known_ids = load_encodings()
    recognize_live(known_encodings, known_ids)
