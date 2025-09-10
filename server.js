// Importa o Express
const express = require('express');
const app = express();

// Render (e Heroku, etc.) exige usar process.env.PORT
const PORT = process.env.PORT || 3000;

// Lista de cidades com suas coordenadas (latitude, longitude)
const LOCATIONS = [
  { name: 'São Paulo, BR', lat: -23.55052, lon: -46.63331 },
  { name: 'Damascus, SY (Damasco)', lat: 33.51381, lon: 36.27653 },
  { name: 'Dhaka, BD (Bangladesh)', lat: 23.77718, lon: 90.39945 }
];

// Função que busca dados da API Open-Meteo
async function fetchWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;
  const res = await fetch(url);
  const data = await res.json();
  return data;
}

// Rota principal "/"
// Rota principal "/"
app.get('/', async (req, res) => {
    try {
      const results = [];
  
      for (const loc of LOCATIONS) {
        const data = await fetchWeather(loc.lat, loc.lon);
        const current = data.current_weather;
        const daily = data.daily;
  
        results.push({
          city: loc.name,
          temp_current: current.temperature,
          windspeed: current.windspeed,
          winddirection: current.winddirection,
          temp_max: daily.temperature_2m_max[0],
          temp_min: daily.temperature_2m_min[0]
        });
      }
  
      // HTML estilizado
      let html = `<!DOCTYPE html>
  <html lang="pt-BR">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Clima Atual</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        background: linear-gradient(120deg, #89f7fe, #66a6ff);
        margin: 0;
        padding: 20px;
        color: #333;
      }
      h1 {
        text-align: center;
        margin-bottom: 20px;
        color: #222;
        font-size: 2rem;
      }
      table {
        border-collapse: collapse;
        width: 90%;
        margin: auto;
        background: #fff;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 4px 15px rgba(0,0,0,0.1);
      }
      th, td {
        padding: 14px 18px;
        text-align: center;
      }
      th {
        background: #4a90e2;
        color: #fff;
        font-size: 1rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }
      tr:nth-child(even) {
        background: #f2f7ff;
      }
      tr:hover {
        background: #e8f0ff;
        transition: 0.3s;
      }
      td {
        font-size: 1rem;
      }
      footer {
        margin-top: 30px;
        text-align: center;
        font-size: 0.9rem;
        color: #444;
      }
    </style>
  </head>
  <body>
    <h1>Clima Atual — Open-Meteo</h1>
    <table>
      <tr>
        <th>Cidade</th>
        <th>Temperatura Atual (°C)</th>
        <th>Vento (km/h)</th>
        <th>Direção do Vento (°)</th>
        <th>Máxima (°C)</th>
        <th>Mínima (°C)</th>
      </tr>`;
  
      for (const r of results) {
        html += `<tr>
          <td>${r.city}</td>
          <td>${r.temp_current}</td>
          <td>${r.windspeed}</td>
          <td>${r.winddirection}</td>
          <td>${r.temp_max}</td>
          <td>${r.temp_min}</td>
        </tr>`;
      }
  
      html += `</table>
      <footer>
        <p>Dados fornecidos pela <a href="https://open-meteo.com" target="_blank">Open-Meteo</a></p>
      </footer>
  </body>
  </html>`;
  
      res.send(html);
    } catch (err) {
      res.status(500).send("Erro: " + err.message);
    }
  });
  

// Inicia o servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
