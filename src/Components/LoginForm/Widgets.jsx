import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ReactApexChart from "react-apexcharts";
import dayjs from "dayjs";
import "./Widgets.css";
import DropDown from "./DropDown";

export default function MultiIntervalChart() {
  const [date, setDate] = useState(null);
  const [interval, setInterval] = useState("1min");

  const [priceSeries, setPriceSeries] = useState([]);
  const [rsiSeries, setRsiSeries] = useState([]);
  const [macdSeries, setMacdSeries] = useState([]);

  const [chartType, setChartType] = useState("line");
  const [indicator, setIndicator] = useState("");

  const navigate = useNavigate();
  const getDateStr = () => dayjs(date).format("YYYY-MM-DD");
  useEffect(() => {
    fetch(`${process.env.REACT_APP_BACKEND_URL}/me`, {
      credentials: "include",
    })
      .then(res => res.json())
      .then(d => !d.logged_in && navigate("/"))
      .catch(() => navigate("/"));
  }, [navigate]);

  const loadLineChart = async () => {
    if (!date) return alert("Select date");

    const res = await fetch(
      `${process.env.REACT_APP_BACKEND_URL}/nifty-range?date=${getDateStr()}&interval=${interval}`
    );
    const data = await res.json();

    setChartType("line");
    setPriceSeries([
      {
        name: "NIFTY",
        data: data.map(p => ({
          x: `${getDateStr()}T${p.time}`,
          y: p.NIFTY,
        })),
      },
    ]);

    setRsiSeries([]);
    setMacdSeries([]);
  };

  const loadCandlestickChart = async () => {
    if (!date) return alert("Select date");

    const res = await fetch(
      `${process.env.REACT_APP_BACKEND_URL}/nifty-candles?date=${getDateStr()}&interval=${interval}`
    );
    const data = await res.json();

    setChartType("candlestick");
    setPriceSeries([
      {
        name: "Candlestick",
        type: "candlestick",
        data: data.map(p => ({
          x: `${getDateStr()}T${p.time}`,
          y: [p.open, p.high, p.low, p.close],
        })),
      },
    ]);

    setRsiSeries([]);
    setMacdSeries([]);
  };
  const applyPriceIndicator = async () => {
    if (!indicator || indicator === "rsi" || indicator === "macd") return;

    const urlMap = {
      sma: "/nifty-sma",
      ema: "/nifty-ema",
      bb: "/nifty-bb",
    };

    const res = await fetch(
      `${process.env.REACT_APP_BACKEND_URL}${urlMap[indicator]}?date=${getDateStr()}&interval=${interval}`
    );
    const data = await res.json();

    let series = [];

    if (indicator === "bb") {
      series = [
        {
          name: "SMA",
          type: "line",
          data: data.map(d => ({ x: `${getDateStr()}T${d.time}`, y: d.sma })),
        },
        {
          name: "Upper",
          type: "line",
          data: data.map(d => ({ x: `${getDateStr()}T${d.time}`, y: d.upper })),
        },
        {
          name: "Lower",
          type: "line",
          data: data.map(d => ({ x: `${getDateStr()}T${d.time}`, y: d.lower })),
        },
      ];
    } else {
      series = [
        {
          name: indicator.toUpperCase(),
          type: "line",
          data: data.map(d => ({
            x: `${getDateStr()}T${d.time}`,
            y: d.value ?? d.EMA,
          })),
        },
      ];
    }

    setPriceSeries(prev => [prev[0], ...series]);
  };

  const loadRSI = async () => {
    const res = await fetch(
      `${process.env.REACT_APP_BACKEND_URL}/nifty-rsi?date=${getDateStr()}&interval=${interval}`
    );
    const data = await res.json();

    setRsiSeries([
      {
        name: "RSI",
        data: data.map(d => ({
          x: `${getDateStr()}T${d.time}`,
          y: d.RSI,
        })),
      },
    ]);
  };

  const loadMACD = async () => {
    const res = await fetch(
      `${process.env.REACT_APP_BACKEND_URL}/nifty-macd?date=${getDateStr()}&interval=${interval}`
    );
    const data = await res.json();

    setMacdSeries([
      {
        name: "MACD",
        type: "line",
        data: data.map(d => ({ x: `${getDateStr()}T${d.time}`, y: d.macd })),
      },
      {
        name: "Signal",
        type: "line",
        data: data.map(d => ({ x: `${getDateStr()}T${d.time}`, y: d.signal })),
      },
      {
        name: "Histogram",
        type: "bar",
        data: data.map(d => ({ x: `${getDateStr()}T${d.time}`, y: d.histogram })),
      },
    ]);
  };

  useEffect(() => {
    if (!indicator) return;

    if (indicator === "rsi") loadRSI();
    else if (indicator === "macd") loadMACD();
    else applyPriceIndicator();
  }, [indicator]);

  const priceOptions = {
    chart: { zoom: { enabled: true } },
    colors : [
      "#2962FF",
      "#000000ff",
      "#e9ba12ff",
      "#e60edfff"
    ],
    xaxis: {
      type: "datetime",
      labels: { datetimeUTC: false }
    },
    yaxis: {
      labels: {
        formatter: val => val.toFixed(2)
      }
    },
    stroke : {
      width : 2
    },
    title: { text: "NIFTY", align: "left" },
  };

  const rsiOptions = {
    chart: { height: 200 },
    xaxis: {
      type: "datetime",
      labels: { datetimeUTC: false }
    },
    yaxis: {
      min: 0,
      max: 100,
      labels: {
        formatter: val => val.toFixed(2)
      }
    },
    annotations: {
      yaxis: [
        { y: 70, borderColor: "#ff0000" },
        { y: 30, borderColor: "#00ff00" },
      ],
    },
    stroke : {
      width : [2,2,2]
    },
    title: { text: "RSI", align: "left" },
  };

  const macdOptions = {
    chart: { height: 300 },
    colors: [
      "#2962FF",
      "#FF6D00",
    ],
    xaxis: {
      type: "datetime",
      labels: { datetimeUTC: false }
    },
    yaxis: {
      labels: {
        formatter: val => val.toFixed(2)
      }
    },
    plotOptions: {
      bar: {
        columnWidth: "70%",
        colors: {
          ranges: [
            {
              from: Number.NEGATIVE_INFINITY,
              to: 0,
              color: "#e53935"
            },
            {
              from: 0,
              to: Number.POSITIVE_INFINITY,
              color: "#47ee5aff"
            }
          ]
        }
      }
    },
    stroke: {
      width: [2, 2, 3]
    },
    title: { text: "MACD", align: "left" },
  };

  return (
    <div className="overall">
      <DropDown />

      <div className="controls">
        <input type="date" onChange={e => setDate(new Date(e.target.value))} />

        <select value={interval} onChange={e => setInterval(e.target.value)}>
          <option value="1min">1 min</option>
          <option value="5min">5 min</option>
        </select>

        <button onClick={loadLineChart}>Line</button>
        <button onClick={loadCandlestickChart}>Candlestick</button>

        <select onChange={e => setIndicator(e.target.value)}>
          <option value="">-- Indicator --</option>
          <option value="sma">SMA</option>
          <option value="ema">EMA</option>
          <option value="bb">BB</option>
          <option value="rsi">RSI</option>
          <option value="macd">MACD</option>
        </select>
      </div>

      <div className="chart-wrapper">
        {priceSeries.length > 0 && (
          <ReactApexChart
            options={priceOptions}
            series={priceSeries}
            type={chartType}
            height={500}
          />
        )}

        {rsiSeries.length > 0 && (
          <ReactApexChart
            options={rsiOptions}
            series={rsiSeries}
            type="line"
            height={400}
          />
        )}

        {macdSeries.length > 0 && (
          <ReactApexChart
            options={macdOptions}
            series={macdSeries}
            height={400}
          />
        )}
      </div>
    </div>
  );
}
