# Weather App

A simple weather lookup application with a local frontend that searches city names and a Node.js backend that fetches weather data from the OpenWeatherMap API.

## Project structure

- `back-end/` - Express server that proxies requests to OpenWeatherMap and returns weather data.
- `front-end/` - Static UI that loads city search data and displays current weather in a modal.

## Features

- Search for cities using autocomplete from `front-end/city.list.json`
- Fetch current weather by city name and optional country code
- Display temperature, humidity, wind speed, and weather conditions
- Uses CORS so the frontend can request weather data from the backend

## Prerequisites

- Node.js (v16+ recommended)
- npm
- A modern web browser

## Backend setup

1. Open a terminal and navigate to the backend folder:

```bash
cd back-end
```

2. Install dependencies:

```bash
npm install
```

3. Start the backend server:

```bash
npm start
```

If `nodemon` is not installed globally, you can also run:

```bash
node server.js
```

4. The backend will listen on `http://localhost:5050` by default.

### Backend configuration

The backend reads these values from `back-end/enviroment.js`:

- `api_key` - OpenWeatherMap API key
- `units` - units for temperature (`metric`)
- `port` - server port (`5050`)

> Update `back-end/enviroment.js` if you need to change the API key or port.

## Frontend setup

1. Open `front-end/index.html` in a browser.
2. Make sure the backend is running at `http://localhost:5050`.
3. Type a city or country into the search box.
4. Select a result to view the weather details.

The frontend loads search suggestions from `front-end/city.list.json` and requests weather data from the backend.

## Frontend functionality

The frontend is built around `front-end/script.js` and provides the following behavior:

- Loads the local `city.list.json` file once on page load.
- Uses a debounced search input to filter cities and countries as the user types.
- Displays search results in a scrolling result list with infinite loading.
- Attaches click handlers to each result so selecting a city loads weather for that city and optional country code.
- Calls the backend endpoint at `http://localhost:5050/get-weather/{city}` or `.../{city}/{country}`.
- When data is returned, the UI populates the weather modal with:
  - city name
  - weather icon
  - weather condition label
  - current temperature
  - feels-like temperature
  - humidity
  - wind speed
- Opens a modal overlay showing the weather details.
- Allows closing the modal by clicking the close button, clicking outside the modal, or pressing Escape.

The frontend also includes these implementation details:

- `debounce(...)` delays search execution by 300ms to reduce repeated filtering while typing.
- `performSearch(...)` filters the city list based on the typed query and country code.
- `loadMoreResults()` and an `IntersectionObserver` implement incremental loading when the user scrolls through search results.
- `StringBuilder(...)` formats the displayed values for temperature, humidity, and wind speed.

## API endpoint

### GET /get-weather/:city{/:country}

- `city` - required city name
- `country` - optional ISO country code

Example requests:

```bash
GET http://localhost:5050/get-weather/London
GET http://localhost:5050/get-weather/Paris/FR
```

### Response format

The API returns JSON with a `message` and a `response` object containing OpenWeatherMap data:

```json
{
  "message": "Operation Completed",
  "response": {
    "weather": [...],
    "main": {...},
    "wind": {...},
    "name": "City Name",
    ...
  }
}
```

## How it works

1. The frontend sends a request to `http://localhost:5050/get-weather/{city}`.
2. The backend uses OpenWeatherMap Geocoding API to resolve the city name to latitude/longitude.
3. The backend then calls OpenWeatherMap Current Weather API to fetch weather details.
4. The backend returns the weather payload to the frontend.

## Notes

- This project uses a hard-coded API key in `back-end/enviroment.js`. For production use, move the key into environment variables or a secure secret store.
- The frontend currently expects the backend on `localhost:5050`. If you change the backend port, update `front-end/script.js` accordingly.

## Author

Lefter Sotiri

## License

MIT
