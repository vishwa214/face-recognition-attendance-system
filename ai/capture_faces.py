import base64
import cv2


def encode_image(frame):
    _, buffer = cv2.imencode('.jpg', frame)
    jpg_bytes = buffer.tobytes()
    return 'data:image/jpeg;base64,' + base64.b64encode(jpg_bytes).decode('utf-8')


def capture_images(output_count=25):
    cap = cv2.VideoCapture(0)
    collected = []
    while cap.isOpened() and len(collected) < output_count:
        success, frame = cap.read()
        if not success:
            break
        cv2.imshow('Capture Student Faces - Press Q to quit', frame)
        key = cv2.waitKey(1) & 0xFF
        if key == ord('q'):
            break
        if len(collected) % 5 == 0:
            collected.append(encode_image(frame))
    cap.release()
    cv2.destroyAllWindows()
    return collected


if __name__ == '__main__':
    images = capture_images()
    print(f'Captured {len(images)} images.')
