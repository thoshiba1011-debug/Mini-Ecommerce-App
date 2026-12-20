
const API_KEY = "6a22ec2a1419c283bf11db17b2a9f500";

async function getWeather() {

    const cityName = document.getElementById("cityInput").value.trim();
    const error = document.getElementById("error");
    const weather = document.getElementById("weather");
    const forecast = document.getElementById("forecast");

    error.textContent = "";
    weather.hidden = true;
    forecast.innerHTML = "";
    document.getElementById("forecastTitle").hidden = true;

    if (cityName === "") {
        error.textContent = "Please enter a city name!";
        return;
    }

    try {

        const currentURL =
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cityName)}&appid=${API_KEY}&units=metric`;

        const forecastURL =
            `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(cityName)}&appid=${API_KEY}&units=metric`;

        const currentResponse = await fetch(currentURL);

        if (!currentResponse.ok) {
            const errorData = await currentResponse.json();

            if (currentResponse.status === 401) {
                throw new Error("Invalid API key! Check your API key.");
            }

            if (currentResponse.status === 404) {
                throw new Error("City not found! Try again.");
            }

            throw new Error(errorData.message || "Something went wrong!");
        }

        const currentData = await currentResponse.json();

        const forecastResponse = await fetch(forecastURL);

        if (!forecastResponse.ok) {
            throw new Error("Unable to load forecast!");
        }

        const forecastData = await forecastResponse.json();

        document.getElementById("city").textContent =
            currentData.name + ", " + currentData.sys.country;

        document.getElementById("temperature").textContent =
            Math.round(currentData.main.temp) + "°C";

        document.getElementById("description").textContent =
            currentData.weather[0].description;

        document.getElementById("humidity").textContent =
            currentData.main.humidity;

        document.getElementById("wind").textContent =
            currentData.wind.speed;

        document.getElementById("icon").src =
            `https://openweathermap.org/img/wn/${currentData.weather[0].icon}@2x.png`;

        weather.hidden = false;

        displayForecast(forecastData.list);

    } catch (err) {

        error.textContent = err.message;

    }
}

function displayForecast(data) {

    const forecast = document.getElementById("forecast");
    const forecastTitle = document.getElementById("forecastTitle");

    const dailyData = {};

    data.forEach(item => {

        const date = item.dt_txt.split(" ")[0];

        if (!dailyData[date] || item.dt_txt.includes("12:00:00")) {
            dailyData[date] = item;
        }

    });

    const days = Object.values(dailyData).slice(0, 5);

    days.forEach(day => {

        const date = new Date(day.dt * 1000);

        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <p>${date.toLocaleDateString("en-US", {
                weekday: "short"
            })}</p>

            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png"
                 alt="${day.weather[0].description}">

            <h3>${Math.round(day.main.temp)}°C</h3>

            <p>${day.weather[0].description}</p>
        `;

        forecast.appendChild(card);

    });

    forecastTitle.hidden = false;
}

document.getElementById("cityInput").addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});
