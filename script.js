// script.js

// ===== DATA SIMULASI (kamu bisa tambah titik di sini) =====
const kecamatanPoints = [
  {name:"Sumenep Kota", lat:-7.033, lon:113.916, forecast24:{ "08:00":"Cerah","09:00":"Hujan Ringan","10:00":"Cerah","11:00":"Hujan Sedang","12:00":"Cerah","13:00":"Cerah" }},
  {name:"Batang-Batang", lat:-7.050, lon:113.950, forecast24:{ "08:00":"Hujan Ringan","09:00":"Hujan Sedang","10:00":"Cerah","11:00":"Cerah","12:00":"Cerah","13:00":"Hujan Ringan" }},
  {name:"Gapura", lat:-7.010, lon:113.900, forecast24:{ "08:00":"Cerah","09:00":"Cerah","10:00":"Cerah","11:00":"Cerah","12:00":"Cerah","13:00":"Cerah" }},
  {name:"Talango", lat:-7.088715, lon:114.013120, forecast24:{ "08:00":"Cerah","09:00":"Hujan Ringan","10:00":"Cerah","11:00":"Cerah","12:00":"Hujan Ringan","13:00":"Cerah" }},
  {name:"Kalianget Timur", lat:-7.0482616, lon:113.9413337, forecast24:{ "08:00":"Hujan Ringan","09:00":"Cerah","10:00":"Cerah","11:00":"Hujan Ringan","12:00":"Cerah","13:00":"Cerah" }},
  {name:"Kalianget Barat", lat:-7.0361048, lon:113.9253768, forecast24:{ "08:00":"Cerah","09:00":"Cerah","10:00":"Hujan Ringan","11:00":"Cerah","12:00":"Cerah","13:00":"Hujan Ringan" }},
  {name:"Bluto", lat:-7.113049, lon:113.802597, forecast24:{ "08:00":"Hujan Sedang","09:00":"Hujan Ringan","10:00":"Cerah","11:00":"Cerah","12:00":"Cerah","13:00":"Hujan Ringan" }},
  {name:"Saronggi", lat:-7.0841005, lon:113.8204769, forecast24:{ "08:00":"Cerah","09:00":"Cerah","10:00":"Hujan Ringan","11:00":"Hujan Sedang","12:00":"Cerah","13:00":"Cerah" }}
];

// ===== waktu helper =====
function formatWaktu(dateObj = new Date()) {
  const hariIndo = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
  const bulanIndo = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  const now = dateObj;
  const hari = hariIndo[now.getDay()];
  const tanggal = String(now.getDate()).padStart(2,'0');
  const bulan = bulanIndo[now.getMonth()];
  const tahun = now.getFullYear();
  const jam = String(now.getHours()).padStart(2,'0');
  const menit = String(now.getMinutes()).padStart(2,'0');
  return `${hari}, ${tanggal} ${bulan} ${tahun} • ${jam}:${menit}`;
}

// ===== helper jam terdekat (dari jamKeys) =====
const jamKeys = Object.keys(kecamatanPoints[0].forecast24);
function getNearestJamKey() {
  const now = new Date();
  const hour = now.getHours();
  const candidates = jamKeys.map(k => {
    const h = parseInt(k.split(':')[0],10);
    return { key:k, diff: Math.abs(h-hour) };
  });
  candidates.sort((a,b)=>a.diff-b.diff);
  return candidates[0].key;
}

// ===== INISIALISASI UI =====
const kecSelect = document.getElementById('kecamatanSelect');
const feedback = document.getElementById('feedback');
const last5daysTable = document.getElementById('last5daysTable');
const forecastTable = document.getElementById('forecastTable');

kecamatanPoints.forEach(k => {
  kecSelect.add(new Option(k.name, k.name));
});

// tampilkan waktu
document.getElementById('infoWaktu').innerText = `Waktu sekarang: ${formatWaktu()}`;

// ===== GAME =====
document.getElementById('submitGuess').addEventListener('click', ()=> {
  const kec = kecSelect.value;
  const guess = document.getElementById('cuacaGuess').value;
  const jamNow = getNearestJamKey();
  const item = kecamatanPoints.find(k=>k.name===kec);
  const actual = item ? (item.forecast24[jamNow] || "N/A") : "N/A";

  if (guess === actual) {
    feedback.innerHTML = "✅ Tebakan Benar! 🎉";
    feedback.style.color = "green";
    feedback.classList.add("animateConfetti");
    setTimeout(()=>feedback.classList.remove("animateConfetti"),1000);
  } else {
    feedback.innerHTML = `❌ Salah! (${jamNow}) Cuaca sebenarnya: ${actual}`;
    feedback.style.color = "crimson";
    feedback.classList.add("animateShake");
    setTimeout(()=>feedback.classList.remove("animateShake"),500);
  }
});

// ===== 5 HARI TERAKHIR =====
function buildLast5DaysTable(){
  // tanggal 5 hari: 4 hari lalu -> hari ini
  const tanggal5 = [];
  for (let i = 4; i >= 0; i--){
    const d = new Date();
    d.setDate(d.getDate() - i);
    tanggal5.push(d);
  }

  let html = '<table><thead><tr><th>Tanggal</th><th>Kecamatan</th>';
  jamKeys.forEach(h=> html += `<th>${h}</th>`);
  html += '</tr></thead><tbody>';

  tanggal5.forEach(d => {
    const label = `${String(d.getDate()).padStart(2,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${d.getFullYear()}`;
    kecamatanPoints.forEach(k => {
      html += `<tr><td>${label}</td><td>${k.name}</td>`;
      Object.values(k.forecast24).forEach(val => {
        let cls='';
        if(val==="Cerah") cls="cerah";
        else if(val==="Hujan Ringan") cls="hujan-ringan";
        else if(val==="Hujan Sedang") cls="hujan-sedang";
        else if(val==="Hujan Lebat") cls="hujan-lebat";
        html += `<td class="${cls}">${val}</td>`;
      });
      html += '</tr>';
    });
  });

  html += '</tbody></table>';
  last5daysTable.innerHTML = html;
}
buildLast5DaysTable();

// ===== MAP =====
const map = L.map('map').setView([-7.033,113.916],11);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
  attribution:'&copy; OpenStreetMap contributors'
}).addTo(map);

function getStatusColor(status){
  switch(status){
    case "Cerah": return "#ffd54f";
    case "Hujan Ringan": return "#a5d6a7";
    case "Hujan Sedang": return "#ffb74d";
    case "Hujan Lebat": return "#e57373";
    default: return "#90caf9";
  }
}

kecamatanPoints.forEach(k => {
  const jamNow = getNearestJamKey();
  const status = k.forecast24[jamNow] || "N/A";
  const color = getStatusColor(status);
  const marker = L.circleMarker([k.lat,k.lon],{
    color: color,
    fillColor: color,
    fillOpacity: 0.8,
    radius: 9,
    weight: 1
  }).addTo(map);

  marker.bindPopup(`<b>${k.name}</b><br>${jamNow} • ${status}`);

  marker.on('click', () => {
    // build small table of forecast hours
    let t = '<table style="border-collapse:collapse;margin:auto;"><tr><th>Jam</th>';
    Object.keys(k.forecast24).forEach(h => t += `<th>${h}</th>`);
    t += '</tr><tr><td>Cuaca</td>';
    Object.values(k.forecast24).forEach(val => {
      let cls='';
      if(val==="Cerah") cls="cerah";
      else if(val==="Hujan Ringan") cls="hujan-ringan";
      else if(val==="Hujan Sedang") cls="hujan-sedang";
      else if(val==="Hujan Lebat") cls="hujan-lebat";
      t += `<td class="${cls}">${val}</td>`;
    });
    t += '</tr></table>';

    const waktuKlik = formatWaktu();
    forecastTable.innerHTML = `<h4>${k.name} — ${waktuKlik}</h4>` + t;
  });
});

// center map if no fit
map.invalidateSize();
