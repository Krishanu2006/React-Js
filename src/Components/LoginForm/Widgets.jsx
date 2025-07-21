import React, { useState, useEffect } from "react";
import ReactApexChart from "react-apexcharts";
import dayjs from "dayjs";

export default function MultiIntervalChart() {
  const [date, setDate] = useState(null);
  const [interval, setInterval] = useState("1min");
  const [lineSeries, setLineSeries] = useState([]);
  const [candleSeries, setCandleSeries] = useState([]);
  const [indicator, setIndicator] = useState("");

  const getDateStr = () => dayjs(date).format("YYYY-MM-DD");

  const loadSMA = async () => {
    const url = `http://localhost:8001/nifty-sma?date=${getDateStr()}&interval=${interval}`;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json(); // [{ time, value }]

      const data = json.map(p => ({
        x: `${getDateStr()}T${p.time}`,
        y: p.value
      }));

      return {
        name: "SMA",
        data,
        color: "#0a0a0aff"
      };
    } catch (err) {
      console.error(err);
      alert("Failed to fetch SMA");
      return null;
    }
  };

  const loadEMA = async () => {
    const formattedDate = date.toISOString().split("T")[0];  // "2024-05-13"

    try {
      const res = await fetch(`http://localhost:8001/nifty-ema?date=${formattedDate}&interval=${interval}&span=14`);
      const data = await res.json();

      console.log("Fetched EMA data:", data);  // ✅ Check output

      return {
        name: "EMA",
        type: "line",
        color: "#100f0fff",
        data: data.map(d => ({
          x: `${formattedDate}T${d.time}`,  // ✅ Fix here
          y: d.EMA
        }))
      };
    } catch (err) {
      console.error("Error fetching EMA:", err);
      return null;
    }
  };
  const loadRSI = async () => {
    const formattedDate = date.toISOString().split("T")[0];

    try {
      const res = await fetch(`http://localhost:8001/nifty-rsi?date=${formattedDate}&interval=${interval}&span=14`);
      const data = await res.json();

      console.log("Fetched RSI data:", data);

      return {
        name: "RSI",
        type: "line",
        color: "#e91e63",
        data: data
          .filter(d => d.RSI != null && !isNaN(d.RSI))
          .map(d => ({
            x: `${formattedDate}T${d.time}`,
            y: d.RSI
          }))
      };
    } catch (err) {
      console.error("Error fetching RSI:", err);
      return null;
    }
  };
  const loadBB = async () => {
    const formattedDate = date.toISOString().split("T")[0];

    try {
      const res = await fetch(`http://localhost:8001/nifty-bb?date=${formattedDate}&interval=${interval}`);
      const data = await res.json();

      console.log("Fetched BB data:", data);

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
          color: "#00FF00",
          data: data.map(d => ({ x: `${formattedDate}T${d.time}`, y: d.upper }))
        },
        {
          name: "Lower Band",
          type: "line",
          color: "#FF0000",
          data: data.map(d => ({ x: `${formattedDate}T${d.time}`, y: d.lower }))
        }
      ];
    } catch (err) {
      console.error("Error fetching BB:", err);
      return [];
    }
  };




  const loadLineChart = async () => {
    if (!date) {
      alert("Select a date");
      return;
    }

    const url = `http://localhost:8001/nifty-range?date=${getDateStr()}&interval=${interval}`;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json(); // [{time, NIFTY}]

      const priceData = json.map(p => ({
        x: `${getDateStr()}T${p.time}`,
        y: p.NIFTY
      }));

      const series = [{ name: "NIFTY", data: priceData }];
      setLineSeries(series);
      setCandleSeries([]);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch line chart data");
    }
  };

  const loadCandlestickChart = async () => {
    if (!date) {
      alert("Select a date");
      return;
    }

    const url = `http://localhost:8001/nifty-candles?date=${getDateStr()}&interval=${interval}`;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json(); // [{ time, open, high, low, close }]

      const candleData = json.map(p => ({
        x: `${getDateStr()}T${p.time}`,
        y: [p.open, p.high, p.low, p.close]
      }));

      const combinedSeries = [
        {
          type: "candlestick",
          name: "Candlestick",
          data: candleData
        }
      ];

      setCandleSeries(combinedSeries);
      setLineSeries([]);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch candlestick data");
    }
  };

  const lineOptions = {
    chart: { type: "line", zoom: { enabled: true } },
    xaxis: { type: "datetime", labels: { datetimeUTC: false } },
    stroke: { width: 2 },
    title: { text: "NIFTY Line Chart", align: "left" }
  };

  const candleOptions = {
    chart: { type: "candlestick", zoom: { enabled: true } },
    xaxis: { type: "datetime", labels: { datetimeUTC: false } },
    title: { text: "NIFTY Candlestick Chart", align: "left" }
  };

  // ✅ EFFECT: Apply Indicator when selected
  useEffect(() => {
    const applyIndicator = async () => {
      if (!indicator) return;

      let data = [];

      if (indicator === "sma") data = [await loadSMA()];
      else if (indicator === "ema") data = [await loadEMA()];
      else if (indicator === "rsi") data = [await loadRSI()];
      else if (indicator === "bb") data = await loadBB();

      if (!data || data.length === 0) return;

      if (candleSeries.length > 0) {
        const base = candleSeries.find(s => s.type === "candlestick");
        setCandleSeries([base, ...data]);
      }

      if (lineSeries.length > 0) {
        const base = lineSeries.find(s => s.name === "NIFTY");
        setLineSeries([base, ...data]);
      }
    };

    applyIndicator();
  }, [indicator]);



  return (
    <div>
      <h2>Select Date & Interval</h2>
      <label>
        Date&nbsp;
        <input
          type="date"
          onChange={e => setDate(new Date(e.target.value))}
        />
      </label>
      &nbsp;&nbsp;
      <label>
        Interval&nbsp;
        <select value={interval} onChange={e => setInterval(e.target.value)}>
          <option value="1sec">1 sec</option>
          <option value="30sec">30 sec</option>
          <option value="1min">1 min</option>
          <option value="5min">5 min</option>
        </select>
      </label>
      &nbsp;&nbsp;
      <button onClick={loadLineChart} disabled={!date}>Line Chart</button>
      &nbsp;
      <button onClick={loadCandlestickChart} disabled={!date}>Candlestick</button>
      &nbsp;
      <select onChange={(e) => setIndicator(e.target.value)} value={indicator}>
        <option value="">-- Indicator --</option>
        <option value="macd">MACD</option>
        <option value="rsi">RSI</option>
        <option value="sma">SMA</option>
        <option value="ema">EMA</option>
        <option value="bb">Bollinger Bands</option>
      </select>

      <div style={{ marginTop: "20px" }}>
        {candleSeries.length > 0 && (
          <ReactApexChart
            options={candleOptions}
            series={candleSeries}
            type="candlestick"
            height={500}
          />
        )}
        {lineSeries.length > 0 && (
          <ReactApexChart
            options={lineOptions}
            series={lineSeries}
            type="line"
            height={500}
          />
        )}
      </div>
    </div>
  );
}
