import { useEffect, useState } from "react";
import "./App.css";
import { Line } from "react-chartjs-2";
import "chart.js/auto";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);

  const API_KEY = "790de1a1015e80add8657fcd1a31369e";

  // Auto location
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;

      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
      );

      const data = await res.json();
      setWeather(data);
      getForecast(latitude, longitude);
    });
  }, []);

  const getForecast = async (lat, lon, cityName = "") => {
    const url = cityName
      ? `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${API_KEY}&units=metric`
      : `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

    const res = await fetch(url);
    const data = await res.json();
    setForecast(data.list.slice(0, 6));
  };

  const getWeather = async () => {
    if (!city) return;

    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );
    const data = await res.json();

    if (data.cod !== 200) return;

    setWeather(data);
    getForecast(null, null, city);
  };

  // 🎨 Dynamic Background
  const getBackground = () => {
    if (!weather) return "default-bg";

    const type = weather.weather[0].main;

    if (type === "Clear") return "sunny-bg";
    if (type === "Rain") return "rainy-bg";
    if (type === "Clouds") return "cloudy-bg";

    return "default-bg";
  };

  // Chart
  const chartData = {
    labels: forecast.map((item) =>
      new Date(item.dt_txt).getHours() + ":00"
    ),
    datasets: [
      {
        label: "Temperature",
        data: forecast.map((item) => item.main.temp),
        borderColor: "#00d4ff",
        backgroundColor: "rgba(0,212,255,0.2)",
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    plugins: {
      legend: { labels: { color: "#fff" } },
    },
    scales: {
      x: {
        ticks: { color: "#fff" },
        grid: { color: "rgba(255,255,255,0.1)" },
      },
      y: {
        ticks: { color: "#fff" },
        grid: { color: "rgba(255,255,255,0.1)" },
      },
    },
  };

  return (
    <div className={`app ${getBackground()}`}>
      {/* NAVBAR */}
      <nav className="navbar">
        <h2>WeatherPro</h2>
      </nav>

      {/* MAIN */}
      <div className="container">
        <h1 className="title">Weather Dashboard</h1>

        <div className="search">
          <input
            type="text"
            placeholder="Search city..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <button onClick={getWeather}>Search</button>
        </div>

        {weather && (
          <div className="card">
            <h2>{weather.name}</h2>
            <h1>{weather.main.temp}°C</h1>
            <p className="desc">{weather.weather[0].description}</p>

            <div className="extra">
              <span>💧 {weather.main.humidity}%</span>
              <span>🌬 {weather.wind.speed} km/h</span>
            </div>
          </div>
        )}

        {forecast.length > 0 && (
          <div className="chart">
            <Line data={chartData} options={chartOptions} />
          </div>
        )}
      </div>

      {/* FOOTER */}
      <footer>© 2026 Shubham Yadav</footer>
    </div>
  );
}

export default App;