// STEP 1: Select the city input field using its id "city-input"
// This is where the user types the city name they want to search for.
let city_input = document.getElementById("city-input");


// STEP 2: Select the Search button using its id "search-btn"
// When the user clicks this button → Fetch weather + show result.
let search_btn = document.getElementById("search-btn");



// STEP 3: Select the weather result card and its child text elements:
// • #weather-result → complete weather box (initially hidden)
// • #city-name → show city + country name
// • #temp → show temperature in °C
// • #windspeed → show wind speed in km/h
let weather_result = document.getElementById("weather-result");
let city_name = document.getElementById("city-name");
let temp = document.getElementById("temp");
let windspeed = document.getElementById("windspeed");



// STEP 4: Select the toast container using id "toast-container"
// All toast notifications will be added here dynamically.
let toast_container = document.getElementById("toast-container");


// STEP 5: Create a function showToast(message, type)
// This function will:
// • Create a new <div> toast box at runtime
// • Add classes: "toast" + style type ("success", "error", "info")
// • Show message passed as parameter (msg text) using "textContent" Property
// • Auto-hide after 2.5 seconds using setTimeout()
// • After hiding the toast visually (opacity 0),
// • Wait 500ms so the fade-out animation finishes,
// • Then remove the toast from the DOM completely

// Toast types example:
//    showToast("Enter a city!", "error")
//    showToast("Fetching weather...", "info")
//    showToast("Weather loaded successfully!", "success")
function showToast(msg, type = "info") {
    let toast_div = document.createElement("div");
    toast_div.classList.add("toast", type);
    toast_div.textContent = msg

    toast_container.appendChild(toast_div);
    
    setTimeout(() => {
        toast_div.style.opacity = "0";

        setTimeout(() => {
            toast_div.remove();
        }, 500);
    }, 2500);
}



// STEP 6: Create an async function getLocation(city)
// Use Open-Meteo Geocoding API to get latitude & longitude
// API URL format:
//   https://geocoding-api.open-meteo.com/v1/search?name=CITY&count=1
// Return: First result (location data) or null if city not found
// Data returned includes:
//   result.name, result.country, result.latitude, result.longitude
async function getLocation(city) {
    try {
        const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);
        const data = await response.json()
        console.log(data);

        if(!data.results || data.results.length == 0) {
            return null;
        }
        
        

        const location = data.results[0];

        return {
            name: location.name,
            country: location.country,
            lat: location.latitude,
            lon: location.longitude
        }
    } catch (error) {
        return null;
    }
}


// STEP 7: Create an async function getWeather(lat, lon)
// Use Open-Meteo Real-Time Weather API
// API URL format:
//   https://api.open-meteo.com/v1/forecast?latitude=LAT&longitude=LON&current_weather=true
// Return: Current temperature + wind speed from JSON response
async function getWeather(lat, lon) {
    try {
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);

        const data = await response.json();
        console.log(data);
        

        return {
            temperature: data.current_weather.temperature,
            windspeed: data.current_weather.windspeed
        }
    }catch(error) {
        return null;
    }
}


// STEP 8: Add click event listener to search button
// Inside event listener:
//   1 Get text from city input (cityInput.value)
//   2 If empty → show error toast: "Enter a city!"
//   3 Show info toast: "Fetching weather..."
//   4 Call getLocation() Function
//     • If no valid location → show "City not found!" toast & hide card
//   5 Call getWeather(lat, lon) Function
//   6 Update weather card UI with fetched data using "textContent" Property:
//     • City name (name + country)
//     • Temperature (°C)
//     • Wind speed (km/h)
//   7 Remove "hidden" class → show the weather card
//   8 Show success toast: "Weather loaded successfully!"


search_btn.addEventListener("click", async () => {
    let city = city_input.value.trim();

    if (city === "") {
        showToast("Enter a city!", "error");
        return;
    }

    showToast("Fetching weather...", "info");

    const location = await getLocation(city);

    if(!location) {
        showToast("City not found!", "error");
        weather_result.classList.add("hidden");
        return;
    }

    const weather = await getWeather(location.lat, location.lon);

    if(!weather) {
        showToast("Weather fetch failed!", "error");
        return;
    }
    // console.log(location, weather);
    

    city_name.textContent = `${location.name}, ${location.country}`;
    temp.textContent = `Temperature: ${weather.temperature} °C`;
    windspeed.textContent = `Wind Speed: ${weather.windspeed} km/h`;

    weather_result.classList.remove("hidden");

    showToast("Weather loaded successfully!", "success");
});