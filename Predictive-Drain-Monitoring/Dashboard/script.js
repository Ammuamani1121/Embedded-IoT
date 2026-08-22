import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, onValue, push, set } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "your fire base apikey",
  authDomain: "yourfirebasename.firebaseapp.com",
  databaseURL: "https://yourfirebasename-default-rtdb.firebaseio.com",
  projectId: "firebaseid",
  storageBucket: "yourfirebasename.appspot.com",
  messagingSenderId: "188924570867",
  appId: "1:188924570867:web:48ed93b4dd59b790e69b86",
  measurementId: "G-JKYB3WMSB3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Elements
const systemStatus = document.getElementById("system-status");
const waterLevelEl = document.getElementById("water-level");
const wasteEl = document.getElementById("waste-status");
const imgStatusEl = document.getElementById("image-status");
const confEl = document.getElementById("image-confidence");
const conditionEl = document.getElementById("condition");
const tempEl = document.getElementById("temp");
const humidityEl = document.getElementById("humidity");
const camFeed = document.getElementById("camera-feed");
const predictionEl = document.getElementById("prediction-result");

// Chart setup
const ctx = document.getElementById("waterChart").getContext("2d");
const waterChart = new Chart(ctx, {
  type: "line",
  data: {
    labels: [],
    datasets: [{
      label: "Water Level (cm)",
      data: [],
      borderColor: "#00b4d8",
      backgroundColor: "rgba(0,180,216,0.2)",
      tension: 0.3,
      fill: true
    }]
  },
  options: {
    animations: {
      tension: { duration: 1000, easing: "easeOutQuad", from: 0.3, to: 0.5, loop: true }
    },
    plugins: { legend: { display: false } },
    scales: {
      y: { beginAtZero: true },
      x: { title: { display: true, text: "Time" } }
    }
  }
});

// Listen to Firebase drain data
const drainRef = ref(db, "drain");
onValue(drainRef, (snapshot) => {
  const data = snapshot.val();
  if (!data) return;

  const val = data.waterLevel ?? 0;
  waterLevelEl.textContent = val;
  const now = new Date().toLocaleTimeString();

  waterChart.data.labels.push(now);
  waterChart.data.datasets[0].data.push(val);
  if (waterChart.data.labels.length > 10) {
    waterChart.data.labels.shift();
    waterChart.data.datasets[0].data.shift();
  }
  waterChart.update();

  if (val < 30) {
    systemStatus.textContent = "Normal";
    systemStatus.className = "status normal";
  } else if (val < 60) {
    systemStatus.textContent = "Warning";
    systemStatus.className = "status warning";
  } else {
    systemStatus.textContent = "Critical";
    systemStatus.className = "status critical";
  }

  wasteEl.textContent = data.irStatus ? "Waste Detected" : "Clear";
  imgStatusEl.textContent = data.image_status || "--";
  confEl.textContent = (data.image_confidence * 100 || 0).toFixed(1) + "%";
  conditionEl.textContent = data.weather?.condition || "--";
  tempEl.textContent = data.weather?.temp || "--";
  humidityEl.textContent = data.weather?.humidity || "--";
  if (data.camera_image) camFeed.src = data.camera_image;
});

// Predictive model simulation
let lastPredictionTime = 0;
async function predictNext() {
  const now = Date.now();
  if (now - lastPredictionTime < 60000) return; // every 1 minute
  lastPredictionTime = now;

  const data = waterChart.data.datasets[0].data.slice(-5);
  const avg = data.reduce((a, b) => a + b, 0) / (data.length || 1);
  const predicted = avg + Math.random() * 5;

  let status = "Normal";
  if (predicted >= 60) status = "Critical";
  else if (predicted >= 30) status = "Warning";

  predictionEl.textContent = `In 5 min: ${predicted.toFixed(1)} cm (${status})`;

  // Save to Firebase history node
  const historyRef = ref(db, "history");
  const newRecord = push(historyRef);
  await set(newRecord, {
    timestamp: new Date().toISOString(),
    waterLevel: waterChart.data.datasets[0].data.at(-1),
    predictedLevel: predicted,
    status
  });
}

// Auto prediction loop
setInterval(predictNext, 60000);
document.getElementById("predict-now").addEventListener("click", predictNext);


