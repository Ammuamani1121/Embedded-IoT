# camera_predict.py
import cv2
import numpy as np
import tensorflow as tf
import firebase_admin
from firebase_admin import credentials, db
import time
import requests

# --- Configuration ---
SERVICE_KEY = "serviceAccountKey.json"
DATABASE_URL = "https://drain-sense-default-rtdb.firebaseio.com/"
MODEL_FILE = "drain_classifier.h5"
CITY = "Hyderabad"
WEATHER_API_KEY = "758754aff8bab5298bde02f91105364d"

# Initialize Firebase
cred = credentials.Certificate(SERVICE_KEY)
firebase_admin.initialize_app(cred, {
    'databaseURL': DATABASE_URL
})
ref = db.reference("drain")

# Load model
model = tf.keras.models.load_model(MODEL_FILE)

# Webcam capture
cap = cv2.VideoCapture(0)
if not cap.isOpened():
    print("Cannot open webcam")
    exit()

print("Camera active, press 'q' to quit.")

def encode_img_to_base64(frame):
    import base64
    _, buffer = cv2.imencode('.jpg', frame, [int(cv2.IMWRITE_JPEG_QUALITY), 60])
    return "data:image/jpeg;base64," + base64.b64encode(buffer).decode('utf-8')

def get_weather():
    try:
        url = f"https://api.openweathermap.org/data/2.5/weather?q={CITY}&appid={WEATHER_API_KEY}&units=metric"
        resp = requests.get(url).json()
        return {
            "temp": resp["main"]["temp"],
            "humidity": resp["main"]["humidity"],
            "condition": resp["weather"][0]["main"]
        }
    except Exception as e:
        print("Weather fetch error:", e)
        return {"temp": None, "humidity": None, "condition": None}

while True:
    ret, frame = cap.read()
    if not ret:
        continue

    img = cv2.resize(frame, (128, 128))
    img_arr = img / 255.0
    img_arr = np.expand_dims(img_arr, axis=0)

    pred = model.predict(img_arr)[0][0]
    status = "Blocked" if pred > 0.5 else "Clear"

    # Overlay
    color = (0,255,0) if status == "Clear" else (0,0,255)
    cv2.putText(frame, f"{status} ({pred:.2f})", (20,40), cv2.FONT_HERSHEY_SIMPLEX, 1, color, 2)
    cv2.imshow("Drain Monitor", frame)

    # Prepare payload
    weather = get_weather()
    img_b64 = encode_img_to_base64(frame)
    payload = {
        "image_status": status,
        "image_confidence": float(pred),
        "camera_image": img_b64,
        "timestamp": int(time.time()),
        "weather": weather
    }
    try:
        ref.update(payload)
    except Exception as e:
        print("Firebase update error:", e)

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

    time.sleep(2)

cap.release()
cv2.destroyAllWindows()
