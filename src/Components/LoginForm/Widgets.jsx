import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ReactApexChart from "react-apexcharts";
import dayjs from "dayjs";
import './Widgets.css'
import DropDown from "./DropDown";


export default function MultiIntervalChart() {
  const [date, setDate] = useState(null);
  const [interval, setInterval] = useState("1min");
  const [lineSeries, setLineSeries] = useState([]);
  const [candleSeries, setCandleSeries] = useState([]);
  const [indicator, setIndicator] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch(`${process.env.REACT_APP_BACKEND_URL}/me`, {
          credentials: "include",
        });
        const data = await res.json();
        if (!data.logged_in) navigate("/");
      } catch (err) {
        console.error("Auth check failed:", err);
        navigate("/");
      }
    };
    checkAuth();
  }, [navigate]);



  const getDateStr = () => dayjs(date).format("YYYY-MM-DD");

  const fetchData = async (url, mapFunc, fallback = null) => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json();
      return mapFunc(json);
    } catch (err) {
      console.error(err);
      alert(`Failed to fetch data from ${url}`);
      return fallback;
    }
  };

  const loadSMA = () => {
    return fetchData(
      `${process.env.REACT_APP_BACKEND_URL}/nifty-sma?date=${getDateStr()}&interval=${interval}`,
      json => ({
        name: "SMA",
        data: json.map(p => ({ x: `${getDateStr()}T${p.time}`, y: p.value })),
        color: "#0a0a0aff",
        type: "line"
      })
    );
  };

  const loadEMA = () => {
    return fetchData(
      `${process.env.REACT_APP_BACKEND_URL}/nifty-ema?date=${getDateStr()}&interval=${interval}&span=14`,
      data => ({
        name: "EMA",
        type: "line",
        color: "#100f0fff",
        data: data.map(d => ({ x: `${getDateStr()}T${d.time}`, y: d.EMA }))
      })
    );
  };

  const loadRSI = () => {
    return fetchData(
      `${process.env.REACT_APP_BACKEND_URL}/nifty-rsi?date=${getDateStr()}&interval=${interval}&span=14`,
      data => ({
        name: "RSI",
        type: "line",
        color: "#e91e63",
        data: data
          .filter(d => d.RSI != null && !isNaN(d.RSI))
          .map(d => ({ x: `${getDateStr()}T${d.time}`, y: d.RSI }))
      })
    );
  };

  const loadBB = async () => {
    const formattedDate = date.toISOString().split("T")[0];

    try {
      const res = await fetch(`${process.env.REACT_APP_BACKEND_URL}/nifty-bb?date=${formattedDate}&interval=${interval}`);
      const data = await res.json();

      if (!data || data.length === 0) return [];

      return [
        {
          name: "SMA",
          type: "line",
          color: "#FFA500",
          data: data.map(d => ({ x: `${formattedDate}T${d.time}`, y: d.sma }))
        },
        {
          name: "Upper Band",
          type: "line",
          color: "#f006e4ff",
          data: data.map(d => ({ x: `${formattedDate}T${d.time}`, y: d.upper }))
        },
        {
          name: "Lower Band",
          type: "line",
          color: "#3315b9ff",
          data: data.map(d => ({ x: `${formattedDate}T${d.time}`, y: d.lower }))
        }
      ];
    } catch (err) {
      console.error("Error fetching BB:", err);
      return [];
    }
  };


  const loadMACD = () => {
    return fetchData(
      `${process.env.REACT_APP_BACKEND_URL}/nifty-macd?date=${getDateStr()}&interval=${interval}`,
      data => [
        {
          name: "MACD",
          type: "line",
          color: "#008FFB",
          data: data.map(d => ({ x: `${getDateStr()}T${d.time}`, y: d.macd })),
          yAxisIndex: 1
        },
        {
          name: "Signal",
          type: "line",
          color: "#FF4560",
          data: data.map(d => ({ x: `${getDateStr()}T${d.time}`, y: d.signal })),
          yAxisIndex: 1
        },
        {
          name: "Histogram",
          type: "area",
          color: "#00E396",
          data: data.map(d => ({ x: `${getDateStr()}T${d.time}`, y: d.histogram })),
          yAxisIndex: 1
        }
      ],
      []
    );
  };


  const loadLineChart = async () => {
    if (!date) return alert("Select a date");

    const url = `${process.env.REACT_APP_BACKEND_URL}/nifty-range?date=${getDateStr()}&interval=${interval}`;
    const res = await fetch(url);
    const json = await res.json();
    console.log("nifty-range response:", json); // 🟢 Add this line

    if (!Array.isArray(json)) {
      console.error("Expected an array, got:", json);
      alert("Invalid response format from /nifty-range endpoint");
      return;
    }

    const priceData = json.map(p => ({ x: `${getDateStr()}T${p.time}`, y: p.NIFTY }));
    setLineSeries([{ name: "NIFTY", data: priceData }]);
    setCandleSeries([]);
  };


  const loadCandlestickChart = async () => {
    if (!date) return alert("Select a date");
    const url = `${process.env.REACT_APP_BACKEND_URL}/nifty-candles?date=${getDateStr()}&interval=${interval}`;
    const res = await fetch(url);
    const json = await res.json();
    console.log("nifty candle response: ",json)
    if (!Array.isArray(json)) {
      console.error("Expected an array, got:", json);
      alert("Invalid response format from /nifty-range endpoint");
      return;
    }
    const candleData = json.map(p => ({ x: `${getDateStr()}T${p.time}`, y: [p.open, p.high, p.low, p.close] }));
    setCandleSeries([{ type: "candlestick", name: "Candlestick", data: candleData }]);
    setLineSeries([]);
  };

  const candleOptions = {
    chart: { type: "candlestick", zoom: { enabled: true } },
    xaxis: { type: "datetime", labels: { datetimeUTC: false } },
    yaxis: [
      { seriesName: "Candlestick", title: { text: "Price" } },
      { opposite: true, seriesName: "MACD", title: { text: "MACD" } }
    ],
    title: { text: "NIFTY Candlestick Chart", align: "left" }
  };

  const lineOptions = {
    chart: { type: "line", zoom: { enabled: true } },
    xaxis: { type: "datetime", labels: { datetimeUTC: false } },
    yaxis: [
      { seriesName: "NIFTY", title: { text: "Price" } },
      { opposite: true, seriesName: "MACD", title: { text: "MACD" } }
    ],
    stroke: { width: 2 },
    title: { text: "NIFTY Line Chart", align: "left" }
  };


  useEffect(() => {
    const applyIndicator = async () => {
      if (!indicator) return;

      let data = [];
      if (indicator === "sma") data = [await loadSMA()];
      else if (indicator === "ema") data = [await loadEMA()];
      else if (indicator === "rsi") data = [await loadRSI()];
      else if (indicator === "bb") data = await loadBB();
      else if (indicator === "macd") data = await loadMACD();

      if (!data || data.length === 0) return;

      if (candleSeries.length > 0) {
        const base = candleSeries.find(s => s.type === "candlestick");
        setCandleSeries([base, ...data]);
      } else if (lineSeries.length > 0) {
        const base = lineSeries.find(s => s.name === "NIFTY");
        setLineSeries([base, ...data]);
      }
    };

    applyIndicator();
  }, [indicator]);

  return (
    <div className="overall">
      <div className="header">
        <DropDown />
      </div>
      <div className="multi-interval-container">
        <h2>Select Date & Interval</h2>

        <div className="controls">
          <label>
            Date&nbsp;
            <input type="date" onChange={e => setDate(new Date(e.target.value))} />
          </label>

          <label>
            Interval&nbsp;
            <select value={interval} onChange={e => setInterval(e.target.value)}>
              <option value="1sec">1 sec</option>
              <option value="30sec">30 sec</option>
              <option value="1min">1 min</option>
              <option value="5min">5 min</option>
            </select>
          </label>

          <button onClick={loadLineChart} disabled={!date}>Line Chart</button>
          <button onClick={loadCandlestickChart} disabled={!date}>Candlestick</button>

          <select onChange={e => setIndicator(e.target.value)} value={indicator}>
            <option value="">-- Indicator --</option>
            <option value="macd">MACD</option>
            <option value="rsi">RSI</option>
            <option value="sma">SMA</option>
            <option value="ema">EMA</option>
            <option value="bb">Bollinger Bands</option>
          </select>
        </div>

        <div className="chart-wrapper">
          {candleSeries.length > 0 && (
            <ReactApexChart options={candleOptions} series={candleSeries} type="candlestick" height={500} />
          )}
          {lineSeries.length > 0 && (
            <ReactApexChart options={lineOptions} series={lineSeries} type="line" height={500} />
          )}
        </div>
      </div>
    </div>
  );
}
