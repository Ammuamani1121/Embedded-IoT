import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyC_VEX1cc_ZV-kV__t7NYWUA17P47Z828o",
  authDomain: "drain-sense.firebaseapp.com",
  databaseURL: "https://drain-sense-default-rtdb.firebaseio.com",
  projectId: "drain-sense",
  storageBucket: "drain-sense.appspot.com",
  messagingSenderId: "188924570867",
  appId: "1:188924570867:web:48ed93b4dd59b790e69b86",
  measurementId: "G-JKYB3WMSB3"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Chart setup
const ctx = document.getElementById("historyChart").getContext("2d");
const historyChart = new Chart(ctx, {
  type: "line",
  data: {
    labels: [],
    datasets: [
      { label: "Measured", borderColor: "#00b4d8", data: [], fill: false },
      { label: "Predicted", borderColor: "#ffb703", data: [], fill: false }
    ]
  },
  options: { responsive: true, plugins: { legend: { position: "bottom" } } }
});

const tableBody = document.querySelector("#historyTable tbody");

// Listen to Firebase history node
onValue(ref(db, "history"), (snapshot) => {
  const data = snapshot.val();
  if (!data) return;

  const records = Object.values(data);
  records.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  historyChart.data.labels = records.map(r => new Date(r.timestamp).toLocaleTimeString());
  historyChart.data.datasets[0].data = records.map(r => r.waterLevel);
  historyChart.data.datasets[1].data = records.map(r => r.predictedLevel);
  historyChart.update();

  tableBody.innerHTML = records.map(r => `
    <tr>
      <td>${new Date(r.timestamp).toLocaleString()}</td>
      <td>${r.waterLevel?.toFixed(1) || '--'}</td>
      <td>${r.predictedLevel?.toFixed(1) || '--'}</td>
      <td>${r.status}</td>
    </tr>
  `).join("");
});
