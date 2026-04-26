const express = require("express");
const cors = require("cors");
const app = express();

const { api_key, port, units } = require("./enviroment"); // Load API key, port, and units from config
app.use(cors());
app.get("/get-weather/:city{/:country}", async (req, res) => {
  const { city, country } = req.params;
  let query_country = country ? `,${country}` : ""; // Add country code if provided

  const GeoCodingAPI = `http://api.openweathermap.org/geo/1.0/direct?q=${city}${query_country}&limit=1&appid=${api_key}`;
  const { lat, lon } = await fetch(GeoCodingAPI)
    .then((res) => res.json())
    .then((data) => data[0]); // Get latitude and longitude from geocoding response

  const CurrentWeatherAPI = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${units}&appid=${api_key}`;
  const weather_res = await fetch(CurrentWeatherAPI)
    .then((res) => res.json())
    .then((data) => data); // Fetch current weather using coordinates

  return res
    .status(200)
    .json({ message: "Operation Completed", response: weather_res }); // Return the weather payload
});

app.listen(port || 5050, () => {
  console.log(
    `Weather API Backend up and running at http://localhost:${port || 5050}`,
  );
});
