// OpenWeatherMap API Configuration
// The actual key is injected during the CI/CD build process for security
const apiKey = '__API_KEY_PLACEHOLDER__';

const searchBtn = document.getElementById('searchBtn');
const cityInput = document.getElementById('cityInput');
const weatherDisplay = document.getElementById('weatherDisplay');
const loader = document.getElementById('loader');
const errorMsg = document.getElementById('errorMsg');

// UI Elements
const cityNameEl = document.getElementById('cityName');
const currentDateEl = document.getElementById('currentDate');
const tempEl = document.getElementById('temp');
const weatherIconEl = document.getElementById('weatherIcon');
const weatherDescEl = document.getElementById('weatherDesc');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('windSpeed');
const forecastListEl = document.getElementById('forecastList');
const forecastSection = document.getElementById('forecastSection');

// Event Listeners
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) fetchWeatherData(city);
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) fetchWeatherData(city);
    }
});

async function fetchWeatherData(city) {
    // Reset UI
    weatherDisplay.style.display = 'none';
    errorMsg.style.display = 'none';
    loader.style.display = 'block';

    try {
        const weatherResponse = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`
        );

        const weatherData = await weatherResponse.json();

        if (!weatherResponse.ok) {
            throw new Error(weatherData.message || 'City not found');
        }

        const forecastResponse = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`
        );
        const forecastData = await forecastResponse.json();

        updateUI(weatherData, forecastData);
    } catch (error) {
        console.error(error);
        loader.style.display = 'none';
        errorMsg.textContent = error.message.charAt(0).toUpperCase() + error.message.slice(1);
        errorMsg.style.display = 'block';
    }
}

function updateUI(weather, forecast) {
    // Current Weather
    cityNameEl.textContent = `${weather.name}, ${weather.sys.country}`;
    
    const options = { weekday: 'long', day: 'numeric', month: 'long' };
    currentDateEl.textContent = new Date().toLocaleDateString('en-US', options);
    
    tempEl.textContent = `${Math.round(weather.main.temp)}°C`;
    weatherDescEl.textContent = weather.weather[0].description;
    humidityEl.textContent = `${weather.main.humidity}%`;
    windSpeedEl.textContent = `${Math.round(weather.wind.speed * 3.6)} km/h`; // Convert m/s to km/h

    // Icon
    const iconCode = weather.weather[0].icon;
    weatherIconEl.src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;

    // Forecast (Process data to get 1 entry per day at 12:00)
    forecastListEl.innerHTML = '';
    const dailyForecast = forecast.list.filter(item => item.dt_txt.includes('12:00:00')).slice(0, 5);

    dailyForecast.forEach(day => {
        const date = new Date(day.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const icon = day.weather[0].icon;
        const temp = Math.round(day.main.temp);

        const forecastItem = document.createElement('div');
        forecastItem.className = 'forecast-item';
        forecastItem.innerHTML = `
            <div class="forecast-day">${dayName}</div>
            <img src="https://openweathermap.org/img/wn/${icon}.png" alt="weather">
            <div class="forecast-temp">${temp}°C</div>
        `;
        forecastListEl.appendChild(forecastItem);
    });

    forecastSection.style.display = 'block';
    
    // Show Display
    loader.style.display = 'none';
    weatherDisplay.style.display = 'block';
}

// Default city on load
window.addEventListener('load', () => {
    // You can set a default city here if desired
    // fetchWeatherData('London');
});
