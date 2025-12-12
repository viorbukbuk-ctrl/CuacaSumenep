// =======================
// DATA KECAMATAN + KOORD
// =======================
const kecamatanData = [
    {name:"Sumenep Kota", lat:-7.033, lon:113.916},
    {name:"Bluto", lat:-7.113049, lon:113.802597},
    {name:"Saronggi", lat:-7.0841, lon:113.8204},
    {name:"Gapura", lat:-7.010, lon:113.900},
    {name:"Talango", lat:-7.0887, lon:114.0131},
    {name:"Kalianget Timur", lat:-7.0482, lon:113.9413},
    {name:"Kalianget Barat", lat:-7.036, lon:113.925}
];

// Warna pastel berbeda tiap titik
const warna = [
  "#ff9bd2", // pink
  "#8cf2c6", // mint
  "#ffd379", // pastel yellow
  "#a6c8ff", // baby blue
  "#ffb8b8", // soft peach
  "#d6b3ff", // lavender
  "#9ef7e5"  // soft turquoise
];

function emot(k) {
    if (k.includes("Cerah")) return "☀️";
    if (k.includes("Berawan")) return "⛅";
    if (k.includes("Hujan Ringan")) return "🌦️";
    if (k.includes("Hujan Sedang")) return "🌧️";
    if (k.includes("Hujan Lebat")) return "⛈️";
}

// =======================
// INIT MAP
// =======================
const map = L.map('map').setView([-7.05,113.9], 11);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

// =======================
// MARKER + SPARKLINE + POPUP
// =======================
let idx = 0;

kecamatanData.forEach(k => {

    fetch(`/api/suhu/${k.name}`)
        .then(res => res.json())
        .then(graf => {

            // warna marker
            const color = warna[idx % warna.length];
            idx++;

            const cid = "spark_" + k.name.replace(/ /g,"_");

            const marker = L.circleMarker([k.lat, k.lon], {
                radius: 12,
                color,
                fillColor: color,
                fillOpacity: 0.85
            }).addTo(map);

            marker.bindPopup(`
                <b>${k.name}</b><br>
                <canvas id="${cid}" width="150" height="70"></canvas>
            `);

            marker.on("popupopen", () => {
                new Chart(document.getElementById(cid), {
                    type: "line",
                    data: {
                        labels: graf.labels,
                        datasets: [{
                            data: graf.suhu,
                            borderColor: color,
                            backgroundColor: color + "55",
                            tension: 0.4,
                            fill: true
                        }]
                    },
                    options: {
                        plugins: { legend: { display:false }},
                        scales: { x:{display:false}, y:{display:false }},
                        elements: { point: { radius:0 }}
                    }
                });
            });

            // =======================
            // CLICK => DETAIL 7 HARI × 24 JAM
            // =======================
            marker.on("click", () => {
                fetch(`/api/forecast/${k.name}`)
                    .then(res => res.json())
                    .then(dat => {

                        let html = `
                            <h2>${dat.kecamatan}</h2>
                            <label>Pilih Hari:</label>
                            <select id="hariSelect" class="btn-green" style="padding:6px; border-radius:6px;">
                        `;

                        dat.forecast.forEach((h, i) => {
                            html += `<option value="${i}">${h.hari} (${h.tanggal})</option>`;
                        });

                        html += `</select><br><br><div id="jamDetail"></div>`;

                        document.getElementById("detail").innerHTML = html;

                        // function render table jam
                        function renderHari(index) {
                            const day = dat.forecast[index];

                            let tb = `
                                <h3>${day.hari}, ${day.tanggal}</h3>
                                <table class="table text-center">
                                    <tr>
                                        <th>Jam</th>
                                        <th>Cuaca</th>
                                        <th>Suhu</th>
                                        <th>Kelembaban</th>
                                    </tr>
                            `;

                            day.data.forEach(j => {
                                tb += `
                                  <tr>
                                      <td>${j.jam}</td>
                                      <td>${emot(j.cuaca)} ${j.cuaca}</td>
                                      <td>${j.suhu}°C</td>
                                      <td>${j.kelembaban}%</td>
                                  </tr>
                                `;
                            });

                            tb += `</table>`;
                            document.getElementById("jamDetail").innerHTML = tb;
                        }

                        // render first day default
                        renderHari(0);

                        // event listener
                        document.getElementById("hariSelect").addEventListener("change", e => {
                            renderHari(Number(e.target.value));
                        });
                    });
            });

        });
});
