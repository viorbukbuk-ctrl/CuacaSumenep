// dom-cuaca.js — handles dashboard current + next hours + kecamatan select

function emot(k){
  if (!k) return "❓";
  if (k.includes("Cerah")) return "☀️";
  if (k.includes("Berawan")) return "⛅";
  if (k.includes("Hujan Ringan")) return "🌦️";
  if (k.includes("Hujan Sedang")) return "🌧️";
  if (k.includes("Hujan Lebat")) return "⛈️";
  return "❓";
}

const sel = document.getElementById('kecSelect');
const keterangan = document.getElementById('keterangan');
const nowJam = document.getElementById('nowJam');
const nowEmot = document.getElementById('nowEmot');
const nowCond = document.getElementById('nowCond');
const nowSuhu = document.getElementById('nowSuhu');
const nowHum = document.getElementById('nowHum');
const nextHoursDiv = document.getElementById('nextHours');

async function loadKecamatan(){
  const res = await fetch('/api/kecamatan');
  const list = await res.json();
  sel.innerHTML = "";
  list.forEach((k,idx) => {
    sel.add(new Option(k,k));
  });
  sel.selectedIndex = 0;
  updateAll();
}

async function updateAll(){
  const k = sel.value;
  keterangan.innerText = `Prakiraan untuk: ${k}`;
  await updateCurrent(k);
}

async function updateCurrent(k){
  try {
    const res = await fetch(`/api/current/${encodeURIComponent(k)}?hours=6`); // fetch 6 next hours
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    // current
    nowJam.innerText = `Jam: ${data.current.jam}`;
    nowEmot.innerText = emot(data.current.cuaca);
    nowCond.innerText = `${data.current.cuaca}`;
    nowSuhu.innerText = `Suhu: ${data.current.suhu} °C`;
    nowHum.innerText = `Kelembaban: ${data.current.kelembaban} %`;

    // next hours
    nextHoursDiv.innerHTML = "";
    data.next.forEach(n => {
      const el = document.createElement('div');
      el.style.padding = "6px 8px";
      el.style.borderRadius = "8px";
      el.style.marginBottom = "6px";
      el.style.background = "rgba(0,0,0,0.03)";
      el.innerHTML = `<strong>${n.jam}</strong> — ${emot(n.cuaca)} ${n.cuaca} — ${n.suhu}°C`;
      nextHoursDiv.appendChild(el);
    });

  } catch (err) {
    console.error(err);
    nowCond.innerText = "Gagal ambil data";
  }
}

document.getElementById('btnRefresh').addEventListener('click', updateAll);
sel.addEventListener('change', updateAll);

document.addEventListener('DOMContentLoaded', loadKecamatan);
