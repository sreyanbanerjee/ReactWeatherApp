import React, { useEffect, useState, useRef, useCallback } from "react";
import "./Weather.css";
import search_icon from "../assets/search.png";
import clear_icon from "../assets/clear.png";
import cloudy_icon from "../assets/cloudy.png";
import drizzle_icon from "../assets/drizzle.png";
import humidity_icon from "../assets/humidity.png";
import snow_icon from "../assets/snow.png";
import wind_icon from "../assets/wind.png";
import rain_icon from "../assets/rain.png";
import clear_bg from "../assets/clear_bg.png";
import cloudy_bg from "../assets/cloudy_bg.png";
import drizzle_bg from "../assets/drizzle_bg.png";
import rain_bg from "../assets/rain_bg.png";
import snow_bg from "../assets/snow_bg.png";
import air_pressure_icon from "../assets/air_pressure.png";
import aqi_icon from "../assets/aqi.png";

// Move icons outside component to prevent re-creation
const allIcons = {
  "01d": clear_icon,
  "01n": clear_icon,
  "02d": cloudy_icon,
  "02n": cloudy_icon,
  "03d": cloudy_icon,
  "03n": cloudy_icon,
  "04d": drizzle_icon,
  "04n": drizzle_icon,
  "09d": rain_icon,
  "09n": rain_icon,
  "10d": rain_icon,
  "10n": rain_icon,
  "13d": snow_icon,
  "13n": snow_icon,
};

const allBackgrounds = {
  "01d": clear_bg,
  "01n": clear_bg,
  "02d": cloudy_bg,
  "02n": cloudy_bg,
  "03d": cloudy_bg,
  "03n": cloudy_bg,
  "04d": drizzle_bg,
  "04n": drizzle_bg,
  "09d": rain_bg,
  "09n": rain_bg,
  "10d": rain_bg,
  "10n": rain_bg,
  "13d": snow_bg,
  "13n": snow_bg,
};

const getAQILevel = (aqi) => {
  const levels = {
    1: "Good",
    2: "Fair",
    3: "Moderate",
    4: "Poor",
    5: "Very Poor",
  };
  return levels[aqi] || "Unknown";
};

function Weather() {
  
  const inputRef = useRef()
  const [weatherData, setWeatherData] = useState(null);
  const [backgroundImage, setBackgroundImage] = useState(clear_bg);

    const search = useCallback(async (city) => {
      if (!city) return;
      
      try {
        const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${import.meta.env.VITE_APP_ID}`;

        const response = await fetch(weatherUrl);
        const data = await response.json();
        
        if (data.cod === 200) {
          const icon = allIcons[data.weather[0].icon] || clear_icon;
          const bg = allBackgrounds[data.weather[0].icon] || clear_bg;
          setBackgroundImage(bg);

          // Get AQI data using lat/lon from weather response
          const lat = data.coord.lat;
          const lon = data.coord.lon;
          const aqiUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${import.meta.env.VITE_APP_ID}`;
          const aqiResponse = await fetch(aqiUrl);
          const aqiData = await aqiResponse.json();
          
          // Handle AQI response - check for valid structure
          let aqi = 1;
          if (aqiData.list && aqiData.list[0] && aqiData.list[0].main) {
            aqi = aqiData.list[0].main.aqi || 1;
          } else {
            console.log("AQI API response:", aqiData);
          }

          setWeatherData({
            humidity: data.main.humidity,
            windSpeed: data.wind.speed,
            temperature: Math.floor(data.main.temp),
            location: data.name,
            icon: icon,
            pressure: data.main.pressure,
            aqi: aqi,
          });
        } else {
          console.error("City not found:", data.message);
        }

      } catch (err) {
        console.error("Error fetching weather data:", err);
      }
    }, []);

    useEffect(() => {
      search("London");
    }, [search]);

    // Handle Enter key in input
    const handleKeyDown = (e) => {
      if (e.key === "Enter") {
        search(inputRef.current.value);
      }
    };

    return (
        <div className="weather-container" style={{ backgroundImage: `url(${backgroundImage})` }}>
            <div className="weather">
                <div className="search-bar">
                    <input ref={inputRef} type="text" placeholder="Search" onKeyDown={handleKeyDown}/>
                    <img src={search_icon} alt="" onClick={() => search(inputRef.current.value)}/>
                </div>
                <div className="weather-content">
                    {weatherData && (
                        <>
                            <img src={weatherData.icon} alt="" className="weather-icon"/>
                            <p className="temperature">{weatherData.temperature}°C</p>
                            <p className="location">{weatherData.location}</p>
                            <div className="weather-data">
                                <div className="row">
                                    <div className="col">
                                        <img src={humidity_icon} alt="" />
                                        <div>
                                            <p>{weatherData.humidity} %</p>
                                            <span>Humidity</span>
                                        </div>
                                    </div>

                                    <div className="col">
                                        <img src={wind_icon} alt="" />
                                        <div>
                                            <p>{weatherData.windSpeed} Km/h</p>
                                            <span>Wind Speed</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="row">
                                    <div className="col">
                                        <img src={air_pressure_icon} alt="" />
                                        <div>
                                            <p>{weatherData.pressure} hPa</p>
                                            <span>Air Pressure</span>
                                        </div>
                                    </div>

                                    <div className="col">
                                        <img src={aqi_icon} alt="" />
                                        <div>
                                            <p>{getAQILevel(weatherData.aqi)}</p>
                                            <span>AQI - {weatherData.aqi}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
)};

export default Weather;