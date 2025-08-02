const API_KEY = "79df20f6123364c1d5ab88bf41565c6e";
let tempUnit = "metric"; 
let recentCities = [];

function searchWeather() {
  const city = document.getElementById("cityInput").value.trim();
  if (!city) return displayError("Please enter a city name.");

  fetchWeatherByCity(city);
  updateRecentCities(city);
}

function getCurrentLocation() {
  if (!navigator.geolocation) {
    return displayError("Geolocation is not supported.");
  }

  navigator.geolocation.getCurrentPosition((position) => {
    fetchWeatherByCoords(position.coords.latitude, position.coords.longitude);
  }, () => {
    displayError("Unable to retrieve your location.");
  });
}

function fetchWeatherByCity(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=${tempUnit}`;
  fetch(url)
    .then(res => res.json())
    .then(data => {
      if (data.cod !== 200) return displayError(data.message);
      displayWeather(data);
      fetchForecast(data.coord.lat, data.coord.lon);
    })
    .catch(() => displayError("Network error while fetching weather."));
}

function fetchWeatherByCoords(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${tempUnit}`;
  fetch(url)
    .then(res => res.json())
    .then(data => {
      displayWeather(data);
      fetchForecast(lat, lon);
    })
    .catch(() => displayError("Network error while fetching weather."));
}

function fetchForecast(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${tempUnit}`;
  fetch(url)
    .then(res => res.json())
    .then(data => {
      displayForecast(data.list);
    });
}

function displayWeather(data) {
  const temp = Math.round(data.main.temp);
  const desc = data.weather[0].description;
  const humidity = data.main.humidity;
  const wind = data.wind.speed;
  const icon = data.weather[0].icon;
  const city = data.name;

  const bgClass = desc.includes("rain") ? "rainy" : "";
  document.body.className = bgClass;

  const alertMsg = tempUnit === "metric" && temp >= 40 ? "🔥 Extreme heat alert!" : "";

  document.getElementById("weatherContainer").innerHTML = `
    <h2 class="text-xl font-bold">${city}</h2>
    <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${desc}" class="mx-auto" />
    <p class="text-lg">${temp}°${tempUnit === "metric" ? "C" : "F"} - ${desc}</p>
    <p>Humidity: ${humidity}%</p>
    <p>Wind Speed: ${wind} m/s</p>
    ${alertMsg ? `<p class="text-red-600 font-semibold">${alertMsg}</p>` : ""}
  `;
}

function displayForecast(list) {
  const container = document.getElementById("forecastContainer");
  container.innerHTML = "";

  const daily = list.filter((_, i) => i % 8 === 0);
  daily.forEach(item => {
    const date = new Date(item.dt_txt).toDateString();
    const icon = item.weather[0].icon;
    const temp = Math.round(item.main.temp);
    const wind = item.wind.speed;
    const humidity = item.main.humidity;

    container.innerHTML += `
      <div class="card text-center">
        <h3 class="font-bold">${date}</h3>
        <img src="https://openweathermap.org/img/wn/${icon}.png" class="mx-auto" />
        <p>${temp}°${tempUnit === "metric" ? "C" : "F"}</p>
        <p>💨 ${wind} m/s</p>
        <p>💧 ${humidity}%</p>
      </div>
    `;
  });
}

function displayError(msg) {
  document.getElementById("weatherContainer").innerHTML = `
    <p class="text-red-600">${msg}</p>
  `;
}

function toggleTempUnit() {
  tempUnit = tempUnit === "metric" ? "imperial" : "metric";
  const city = document.getElementById("cityInput").value.trim();
  if (city) fetchWeatherByCity(city);
}

function updateRecentCities(city) {
  if (!recentCities.includes(city)) {
    recentCities.push(city);
    localStorage.setItem("recentCities", JSON.stringify(recentCities));
  }
  renderRecentCities();
}

function renderRecentCities() {
  recentCities = JSON.parse(localStorage.getItem("recentCities")) || [];
  const dropdown = document.getElementById("cityDropdown");
  const wrapper = document.getElementById("recentCities");
  if (recentCities.length === 0) {
    wrapper.classList.add("hidden");
    return;
  }
  wrapper.classList.remove("hidden");
  dropdown.innerHTML = `<option disabled selected>Select a city</option>`;
  recentCities.forEach(city => {
    dropdown.innerHTML += `<option value="${city}">${city}</option>`;
  });
}

function selectRecentCity() {
  const city = document.getElementById("cityDropdown").value;
  if (city) {
    document.getElementById("cityInput").value = city;
    fetchWeatherByCity(city);
  }
}

window.onload = () => {
  renderRecentCities();
};
document.getElementById("searchButton").addEventListener("click", searchWeather);
document.getElementById("locationButton").addEventListener("click", getCurrentLocation);    
document.getElementById("tempToggle").addEventListener("click", toggleTempUnit);
document.getElementById("cityDropdown").addEventListener("change", selectRecentCity);
document.getElementById("cityInput").addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    searchWeather();
  }
});
// Add event listener for recent cities dropdown
document.getElementById("recentCities").addEventListener("click", () => {
  const dropdown = document.getElementById("cityDropdown");
  if (dropdown.classList.contains("hidden")) {
    dropdown.classList.remove("hidden");
  } else {
    dropdown.classList.add("hidden");
  }
});
document.getElementById("cityDropdown").addEventListener("blur", () => {
  document.getElementById("cityDropdown").classList.add("hidden");
});
document.getElementById("cityDropdown").addEventListener("focus", () => {                                               
  document.getElementById("cityDropdown").classList.remove("hidden");
});     