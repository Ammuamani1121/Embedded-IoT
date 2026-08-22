# Predictive Drain Monitoring System 

A smart IoT-based **Drain Monitoring and Prediction System** that uses **sensors, image processing, and machine learning** to detect drain blockage, monitor water levels, and predict future flooding conditions in real-time using **Firebase** and a **web dashboard**.

---

##  Problem Statement

Urban flooding and clogged drainage systems cause severe damage every year due to poor maintenance and lack of real-time monitoring. Manual inspections are inefficient, reactive, and costly.

---

##  Solution Overview

This project provides an **IoT-powered predictive monitoring system** that continuously tracks **water levels, waste detection, camera feeds, and weather data**, then uses a **lightweight web ML model** to forecast future drain conditions and alert the system early.

---

##  Features

 **Real-time Data Monitoring** — Water level, waste detection, and weather data streamed from Firebase.  
 **Camera Feed Integration** — Live image updates from drain area for AI analysis.  
 **Predictive ML Model (Web-based)** — Predicts future drain water levels (next 5 minutes).  
 **Data History Storage** — Logs historical data for analysis in Firebase.  
**Dynamic Dashboard** — Animated charts, system health indicators, and live feed.  
 **Hardware Integration (ESP8266)** — Collects real-time sensor data via ultrasonic and IR sensors.  
**Alerts and Visualization** — Color-coded warning levels (Normal, Warning, Critical).

---

##  System Architecture
ESP8266 Sensors → Firebase Realtime Database → Web Dashboard (HTML/CSS/JS + TensorFlow.js)
PredictiveDrainProject/
│
├── image_processing/ # Python model training scripts (optional)
│ ├── train_model.py
│ ├── drain_classifier.h5
│
├── web_dashboard/
│ ├── index.html # Dashboard UI
│ ├── style.css # Modern responsive design
│ ├── script.js # Firebase + ML logic + prediction
│
├── hardware/
│ ├── esp8266_drain.ino # Arduino sketch for ESP8266
│
├── firebase/
│ ├── serviceAccountKey.json # (for server-side if needed)
│
└── README.md


---

##  Setup Guide

### 🔹 1. Hardware Setup
1. Use **NodeMCU (ESP8266)**.
2. Connect:
   - Ultrasonic Sensor → D5 (Trig), D6 (Echo)
   - IR Sensor → D7
3. Update your Wi-Fi credentials and Firebase details in:
4. Upload the code to ESP8266 using Arduino IDE.

---

### 2. Firebase Setup
1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Create a new project.
3. Enable:
- Realtime Database
- Authentication → Email/Password
4. Get your **Database URL** and **API Key**.
5. Replace them in both:
- `esp8266_drain.ino`
- `script.js`

---

###  3. Web Dashboard Setup
1. Open `web_dashboard/` folder.
2. Run a local server:
```bash
cd web_dashboard
python -m http.server 8000
