const express = require("express");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.static("public"));

app.post("/meteo", async (req, res) => {
    try {
        const city = req.body.city;

        if (!city) {
            return res.json({ error: "Nessuna città inserita" });
        }

        // 1. GEOCODING
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
        );

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            return res.json({ error: "Città non trovata" });
        }

        const { latitude, longitude, name, country } = geoData.results[0];

        // 2. METEO (SEMPLICE E STABILE)
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
        );

        const weatherData = await weatherResponse.json();
        console.log("RISPOSTA METEO:", JSON.stringify(weatherData, null, 2));

        console.log(weatherData); // debug utile

        const w = weatherData.current_weather;

if (!w) {
    return res.json({ error: "Nessun dato meteo disponibile" });
}

// funzione per tradurre codice meteo
function getWeatherDescription(code) {
    if (code === 0) return "Sereno ☀️";
    if (code <= 3) return "Nuvoloso ☁️";
    if (code <= 48) return "Nebbia 🌫️";
    if (code <= 67) return "Pioggia 🌧️";
    if (code <= 77) return "Neve ❄️";
    if (code <= 99) return "Temporale ⛈️";
    return "Sconosciuto";
}

res.json({
    city: `${name}, ${country}`,
    temperature: w.temperature,
    wind: w.windspeed,
    description: getWeatherDescription(w.weathercode)
});
    } catch (err) {
        console.error(err);
        res.json({ error: "Errore server" });
    }
});

app.listen(3000, () => {
    console.log("SERVER ATTIVO SU http://localhost:3000");
});