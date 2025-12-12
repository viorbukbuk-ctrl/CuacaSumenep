// server.js (ESM)
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.static(__dirname)); // serve from project root

// ---------- Data kecamatan (incl. Kalianget Tim/Brt) ----------
const kecamatanList = [
  "Sumenep Kota",
  "Bluto",
  "Saronggi",
  "Gapura",
  "Talango",
  "Kalianget Timur",
  "Kalianget Barat"
];

// helper random
function rand(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }
const cuacaList = ["Cerah","Berawan","Hujan Ringan","Hujan Sedang","Hujan Lebat"];

// ---------- /api/kecamatan ----------
app.get("/api/kecamatan", (req,res)=>{
  res.json(kecamatanList);
});

// ---------- /api/forecast/:kec  -> 7 hari x 24 jam ----------
app.get("/api/forecast/:kec", (req,res)=>{
  const kec = req.params.kec;
  if (!kecamatanList.includes(kec)) return res.status(404).json({error:"kecamatan not found"});

  const hariNames = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
  const bulanNames = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];

  function mkDate(i){
    const d = new Date();
    d.setDate(d.getDate() + i);
    return { hari: hariNames[d.getDay()], tanggal: `${d.getDate()} ${bulanNames[d.getMonth()]}` };
  }
  const jamList = Array.from({length:24}, (_,i) => `${String(i).padStart(2,'0')}:00`);

  const forecast7 = Array.from({length:7}, (_,dayIndex) => {
    const meta = mkDate(dayIndex);
    const perJam = jamList.map(jam=>{
      return {
        jam,
        cuaca: cuacaList[rand(0,cuacaList.length-1)],
        suhu: rand(24,34),
        kelembaban: rand(50,95)
      };
    });
    return { hari: meta.hari, tanggal: meta.tanggal, data: perJam };
  });

  res.json({ kecamatan: kec, forecast: forecast7, jamList });
});

// ---------- /api/suhu/:kec  -> 7 hari summary (untuk grafik) ----------
app.get("/api/suhu/:kec", (req,res)=>{
  const kec = req.params.kec;
  if (!kecamatanList.includes(kec)) return res.status(404).json({error:"kecamatan not found"});
  const labels = ["Sen","Sel","Rab","Kam","Jum","Sab","Min"];
  const suhu = labels.map(()=>rand(24,34));
  res.json({ kecamatan: kec, labels, suhu });
});

// ---------- /api/current/:kec  -> cuaca saat ini + next N jam (short-term) ----------
app.get("/api/current/:kec", (req,res)=>{
  const kec = req.params.kec;
  const nextHours = Number(req.query.hours) || 3; // default 3 jam ke depan

  if (!kecamatanList.includes(kec)) return res.status(404).json({error:"kecamatan not found"});

  // Build forecast like /api/forecast then pick nearest hour
  const jamList = Array.from({length:24}, (_,i) => `${String(i).padStart(2,'0')}:00`);
  // generate 2 hari (hari ini + besok) so next hours crossing midnight ok
  const genDay = (offset) => {
    return jamList.map(jam => ({
      jam,
      cuaca: cuacaList[rand(0,cuacaList.length-1)],
      suhu: rand(24,34),
      kelembaban: rand(50,95)
    }));
  };
  const day0 = genDay(0);
  const day1 = genDay(1);

  const now = new Date();
  const currHour = now.getHours();
  // find index in jamList equal to currHour (it's currHour:00)
  let idx = currHour;

  // current entry
  const current = day0[idx];

  // build next N hours array
  const next = [];
  let pointerDay = 0; // 0 => day0; 1 => day1
  let pointerIdx = idx + 1;
  for (let h=0; h<nextHours; h++){
    if (pointerIdx >= 24) { pointerDay = 1; pointerIdx = pointerIdx - 24; }
    const entry = (pointerDay === 0) ? day0[pointerIdx] : day1[pointerIdx];
    const date = new Date();
    date.setHours(currHour + (h+1));
    const jamLabel = `${String(date.getHours()).padStart(2,'0')}:00`;
    next.push({ jam: jamLabel, ...entry });
    pointerIdx++;
  }

  res.json({
    kecamatan: kec,
    waktu_server: now.toISOString(),
    current: { jam: `${String(currHour).padStart(2,'0')}:00`, ...current },
    next
  });
});

app.listen(PORT, ()=>console.log(`Server listening http://localhost:${PORT}`));
