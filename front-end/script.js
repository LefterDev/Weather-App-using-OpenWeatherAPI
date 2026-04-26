// Page element references used to display search results and weather details
const getWeatherBtn = document.getElementById("get-weather-btn");
const weatherContainer = document.getElementById("weather-container");
const formContainer = document.getElementById("weather-form");
const citiesInput = document.getElementById("cities");
const resultsList = document.getElementById("resultsList");
const weatherIconIMG = document.getElementById("weather-icon");
const weatherIconTitle = document.getElementById("weather-main");
const mainTemperature = document.getElementById("main-temperature");
const feelsLike = document.getElementById("feels-like");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const windGust = document.getElementById("wind-gust");
const locationEl = document.getElementById("location");
const modalOverlay = document.getElementById("weather-modal-overlay");
const closeModalBtn = document.getElementById("close-modal-btn");

// Fetch weather data from the backend API for a city and optional country code
const getWeather = async (city, country) => {
  country = country ? `/${country}` : "";
  try {
    const api_uri = `http://localhost:5050/get-weather/${city}${country}`;
    const res = await fetch(encodeURI(api_uri));

    const data = await res.json();
    return data;
  } catch (err) {
    console.log(err);
    return null;
  }
};

// Display fetched weather results in the modal UI
const showWeather = async (city, country) => {
  if (!city) return;
  let data = await getWeather(city, country);
  data = data.response;
  if (!data || data.error) {
    alert("Something went wrong, please try again later");
    return;
  } else {
    const iconURI = `https://openweathermap.org/payload/api/media/file/${data.weather?.[0]?.icon || ""}.png`;
    weatherIconIMG.setAttribute("src", iconURI);
    weatherIconTitle.innerText = data.weather?.[0]?.main || "N/A";

    mainTemperature.innerText = StringBuilder("temp", data.main?.temp);
    feelsLike.innerText =
      "Feels like: " + StringBuilder("feels", data.main?.feels_like);
    humidity.innerText =
      "Humidity: " + StringBuilder("hum", data.main?.humidity);
    wind.innerText = "Wind: " + StringBuilder("wind", data.wind?.speed);
    // windGust.innerText = "Gusts: " + StringBuilder("gusts", data.wind?.gust);
    locationEl.innerText = data.name || "N/A";

    weatherContainer.classList.remove("hidden");
    openWeatherModal();
  }
};

// Load weather by parsing selected item text into city and country values
const loadWeather = async (e, item) => {
  e.preventDefault();
  const city = item.split(",")[0];
  const country = item.split(",")[1];
  await showWeather(city, country);
};

/**
 * @param {string} prop
 * @param {number|string|undefined} str
 * @returns {string}
 */
const StringBuilder = (prop, str) => {
  if (str === undefined || str === null || str === "") {
    str = "N/A";
  }

  if (str !== "N/A") {
    switch (prop) {
      case "temp":
      case "feels":
        return `${str}° C`;
      case "hum":
        return `${str}%`;
      case "wind":
      case "gusts":
        return `${str} m/s`;
      default:
        return str;
    }
  } else {
    return str;
  }
};

// Prevent search from firing on every keystroke by delaying calls until typing pauses
const debounce = (func, delay) => {
  let timeoutId;

  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(this, args);
    }, delay);
  };
};

let jsonData = [];
fetch("city.list.json")
  .then((res) => res.json())
  .then((data) => {
    jsonData = data; // store city list for searching
  })
  .catch((err) => console.error(err));

let currentFilteredData = [...jsonData];
let currentIndex = 0;
const itemsPerLoad = 20;
let observer;
const setupObserver = () => {
  if (observer) observer.disconnect();
  const options = {
    root: resultsList,
    rootMargin: "0px",
    threshold: 1.0,
  };
  observer = new IntersectionObserver((entries) => {
    const sentinelEntry = entries[0];
    if (sentinelEntry.isIntersecting) {
      loadMoreResults(); // load more items when sentinel becomes visible
    }
  }, options);
};

const appendSentinel = () => {
  const sentinel = document.createElement("div");
  sentinel.id = "sentinel";
  sentinel.style.height = "1px";
  sentinel.style.width = "100%";
  resultsList.appendChild(sentinel);
  observer.observe(sentinel);
};

const loadMoreResults = () => {
  const nextData = currentFilteredData.slice(
    currentIndex,
    currentIndex + itemsPerLoad,
  );
  if (nextData.length === 0) return;
  const oldSentinel = document.getElementById("sentinel");
  if (oldSentinel) oldSentinel.remove();
  nextData.forEach((item) => {
    const div = document.createElement("div");
    div.classList.add("result-item");
    div.addEventListener("click", (e) =>
      loadWeather(e, `${item.name}, ${item.country}`),
    );
    div.innerHTML = `
      <div class="name">${item.name}</div>
      <div class="country">${item.country}</div>
    `;
    resultsList.appendChild(div);
  });
  currentIndex += itemsPerLoad;
  if (currentIndex < currentFilteredData.length) {
    appendSentinel();
  }
};
const displayResults = () => {
  const data = currentFilteredData.slice(
    currentIndex,
    currentIndex + itemsPerLoad,
  );
  data.forEach((item) => {
    const div = document.createElement("div");
    div.classList.add("result-item");
    div.addEventListener("click", (e) =>
      loadWeather(e, `${item.name}, ${item.country}`),
    );
    div.innerHTML = `
      <div class="name">${item.name}</div>
      <div class="country">${item.country}</div>
    `;
    resultsList.appendChild(div);
  });
  currentIndex += itemsPerLoad;
};

/**
 * @param {Event} e
 * @returns
 */
const performSearch = (e) => {
  const searchString = e.target.value.toLowerCase().trim();
  resultsList.innerHTML = "";
  currentIndex = 0;
  if (searchString === "") {
    resultsList.classList.add("hidden");
    return;
  }
  currentFilteredData = jsonData.filter((item) => {
    return (
      item.name.toLowerCase().includes(searchString) ||
      item.country.toLowerCase().includes(searchString)
    );
  });
  if (currentFilteredData.length === 0) {
    resultsList.classList.remove("hidden");
    resultsList.innerHTML = '<div class="result-item">No results found.</div>';
    return;
  }
  resultsList.classList.remove("hidden");
  setupObserver();
  loadMoreResults();
};

// Handle input events with a 300ms debounce to reduce filtering frequency
let debouncedSearch = debounce(performSearch, 300);
citiesInput.addEventListener("input", debouncedSearch);

// Display initial results if search data is already available
displayResults(jsonData);

function openWeatherModal() {
  modalOverlay.classList.remove("hidden");
}
function closeWeatherModal() {
  modalOverlay.classList.add("hidden");
}
closeModalBtn.addEventListener("click", closeWeatherModal);

// Close modal when clicking outside the card
modalOverlay.addEventListener("click", (event) => {
  if (event.target === modalOverlay) {
    closeWeatherModal();
  }
});

// Close modal with Escape key
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modalOverlay.classList.contains("hidden")) {
    closeWeatherModal();
  }
});
