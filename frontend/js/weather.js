
export async function loadWeather(destination) {
    try {
        console.log("Loading weather for:", destination);

        const response = await fetch(
            `https://voyage-ai-smart-travel-planner-pers-jet.vercel.app/weather/${encodeURIComponent(destination)}`
        );

        const data = await response.json();

        console.log("Weather API Response:", data);

        if (!response.ok || !data.success) {
            throw new Error(data.error || "Unable to load weather.");
        }

        displayWeather(data.weather);

    } catch (error) {
        console.error("Weather Error:", error);

        document.getElementById("weatherCondition").textContent =
            "Weather unavailable";
    }
}

function displayWeather(weather) {
    document.getElementById("weatherCity").textContent = weather.city ?? "--";
    document.getElementById("weatherTemp").textContent = weather.temperature + "°C";
    document.getElementById("weatherCondition").textContent = weather.description ?? "--";
    document.getElementById("weatherHumidity").textContent = weather.humidity + "%";
    document.getElementById("weatherWind").textContent = weather.wind + " m/s";
}
