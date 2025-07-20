// MultiIntervalChart.js
import React, { useState } from "react";
import ReactApexChart from "react-apexcharts";
import dayjs from "dayjs";

export default function MultiIntervalChart() {
  const [date, setDate] = useState(null); // JS Date object
  const [interval, setInterval] = useState("1min");
  const [lineSeries, setLineSeries] = useState([]);
  const [candleSeries, setCandleSeries] = useState([]);

  const getDateStr = () => dayjs(date).format("YYYY-MM-DD");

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

      const data = json.map(p => ({
        x: `${getDateStr()}T${p.time}`,
        y: p.NIFTY
      }));

      setLineSeries([{ name: "NIFTY", data }]);
      setCandleSeries([]); // clear other chart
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
      const json = await res.json(); // [{time, open, high, low, close}]

      const data = json.map(p => ({
        x: `${getDateStr()}T${p.time}`,
        y: [p.open, p.high, p.low, p.close]
      }));

      setCandleSeries([{ data }]);
      setLineSeries([]); // clear other chart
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
      <select onChange={(e) => console.log("Selected:", e.target.value)}>
        <option value="">-- Indicator --</option>
        <option value="macd">MACD</option>
        <option value="rsi">RSI</option>
        <option value="sma">SMA</option>
        <option value="ema">EMA</option>
        <option value="bb">Bollinger Bands</option>
      </select>


      <div style={{ marginTop: "20px" }}>
        {lineSeries.length > 0 && (
          <ReactApexChart
            options={lineOptions}
            series={lineSeries}
            type="line"
            height={500}
          />
        )}
        {candleSeries.length > 0 && (
          <ReactApexChart
            options={candleOptions}
            series={candleSeries}
            type="candlestick"
            height={500}
          />
        )}
      </div>
    </div>
  );
}
