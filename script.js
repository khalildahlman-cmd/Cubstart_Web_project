// Steps 1-3: Read the form, show the task under the matching day, allow delete.
const WEATHER_API_KEY = "4e3b36e48852366f33776510f7ece8c5";
const taskForm = document.getElementById("task-form");
const taskNameInput = document.getElementById("task-name");
const taskDaySelect = document.getElementById("task-day");
const taskTimeInput = document.getElementById("task-time");

// Convert "20:50" (24-hour) into "8:50 PM" (12-hour)
function formatTime(time24) {
  if (time24 === "") {
    return "";
  }

  const parts = time24.split(":"); // ["20", "50"]
  let hour = Number(parts[0]);
  const minutes = parts[1];

  const amPm = hour >= 12 ? "PM" : "AM";

  // Convert 0-23 into 1-12
  hour = hour % 12;
  if (hour === 0) {
    hour = 12; // midnight (0) or noon (12)
  }

  return hour + ":" + minutes + " " + amPm;
}

taskForm.addEventListener("submit", function (event) {
  // Stop the page from reloading
  event.preventDefault();

  // Read what the user entered
  const name = taskNameInput.value.trim();
  const day = taskDaySelect.value;
  const time = taskTimeInput.value;

  // Don't add a blank task
  if (name === "") {
    return;
  }

  // Build the list id from the day name
  // Example: day = "Tuesday" → "list-Tuesday"
  const listId = "list-" + day;

  // Find that day's <ul> by id
  const taskList = document.getElementById(listId);

  // Create a new list item for this task
  const taskItem = document.createElement("li");
  taskItem.className = "task-item";
  taskItem.textContent = formatTime(time) + " - " + name;

  // Delete button for this task only
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "task-delete";
  deleteButton.textContent = "Delete";

  // When clicked, remove this list item from the page
  deleteButton.addEventListener("click", function () {
    taskItem.remove();
  });

  // Put the button inside the <li>, then add the <li> to the day list
  taskItem.appendChild(deleteButton);
  taskList.appendChild(taskItem);

  // Clear the name field so it's ready for the next task
  taskNameInput.value = "";
});

// ---------- Weather (Steps 1-3: form + fetch + show forecast) ----------

const weatherForm = document.getElementById("weather-form");
const cityInput = document.getElementById("city");
const weatherStatus = document.getElementById("weather-status");
const forecastList = document.getElementById("forecast");

// Turn the API JSON into one <li> per day inside #forecast
function showForecast(data) {
  // Clear any old forecast items
  forecastList.innerHTML = "";

  // Remember which calendar days we already added
  const daysShown = {};

  for (let i = 0; i < data.list.length; i++) {
    const entry = data.list[i];

    // entry.dt_txt looks like "2026-03-09 12:00:00"
    const dayKey = entry.dt_txt.split(" ")[0]; // "2026-03-09"

    // Skip if we already have a row for this day
    if (daysShown[dayKey]) {
      continue;
    }
    daysShown[dayKey] = true;

    // Build a readable line: "Monday: 68 F, clear sky"
    const date = new Date(entry.dt_txt);
    const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
    const temp = Math.round(entry.main.temp);
    const description = entry.weather[0].description;

    const item = document.createElement("li");
    item.className = "forecast-item";
    item.textContent = dayName + ": " + temp + " F, " + description;
    forecastList.appendChild(item);
  }
}

weatherForm.addEventListener("submit", function (event) {
  // Stop the page from reloading
  event.preventDefault();

  // Read the city the user typed
  const city = cityInput.value.trim();

  // If the box is empty, tell the user and stop
  if (city === "") {
    weatherStatus.textContent = "Please enter a city";
    forecastList.innerHTML = "";
    return;
  }

  // Show a status message on the page
  weatherStatus.textContent = "Looking up weather for " + city + "...";
  forecastList.innerHTML = "";

  // Build the OpenWeatherMap forecast URL
  // encodeURIComponent keeps spaces/special letters safe in the URL
  const url =
    "https://api.openweathermap.org/data/2.5/forecast?q=" +
    encodeURIComponent(city) +
    "&units=imperial&appid=" +
    WEATHER_API_KEY;

  // Ask the API for data, then handle the reply
  fetch(url)
    .then(function (response) {
      // response.ok is false for bad city, bad key, etc.
      if (!response.ok) {
        throw new Error("Could not find weather for that city");
      }
      // Turn the response body into a JavaScript object
      return response.json();
    })
    .then(function (data) {
      showForecast(data);
      weatherStatus.textContent = "5-day forecast for " + city;
    })
    .catch(function (error) {
      forecastList.innerHTML = "";
      weatherStatus.textContent = error.message;
    });
});
