const warnaKec = {
    "Sumenep Kota": "#ff9bd2",
    "Bluto": "#8cf2c6",
    "Saronggi": "#ffd379",
    "Gapura": "#a6c8ff",
    "Talango": "#ffb8b8",
    "Kalianget Timur": "#d6b3ff",
    "Kalianget Barat": "#9ef7e5"
};

let chart;

// load dropdown
fetch("/api/kecamatan")
    .then(res => res.json())
    .then(list => {
        const sel = document.getElementById("selectKec");
        list.forEach(k => sel.innerHTML += `<option>${k}</option>`);
        loadChart(list[0]); // default
        sel.addEventListener("change", () => loadChart(sel.value));
    });

function loadChart(kec) {
    fetch(`/api/suhu/${kec}`)
        .then(res => res.json())
        .then(dat => {

            if (chart) chart.destroy();

            chart = new Chart(document.getElementById("chartSuhu"), {
                type: "line",
                data: {
                    labels: dat.labels,
                    datasets: [{
                        label: `Suhu — ${dat.kecamatan}`,
                        data: dat.suhu,
                        borderColor: warnaKec[kec],
                        backgroundColor: warnaKec[kec] + "66",
                        borderWidth: 3,
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    plugins: { legend: { display:true }},
                    scales: {
                        y: {
                            ticks: { color:"#555" }
                        },
                        x: {
                            ticks: { color:"#555" }
                        }
                    }
                }
            });
        });
}
