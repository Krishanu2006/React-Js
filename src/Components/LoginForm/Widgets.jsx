// MultiIntervalChart.js
import React, { useState } from "react";
import ReactApexChart from "react-apexcharts";
import dayjs from "dayjs";

export default function MultiIntervalChart() {
  const [date, setDate] = useState(null); // JS Date object
  const [fromTime, setFromTime] = useState("09:15:00");
  const [toTime, setToTime] = useState("15:30:00");
  const [interval, setInterval] = useState("1sec");
  const [series, setSeries] = useState([]);

  const fetchSeries = async (interval, label) => {
    const dateStr = dayjs(date).format("YYYY-MM-DD");
    const url =
      `http://localhost:8001/nifty-range` +
      `?date=${dateStr}` +
      `&from_time=${fromTime}` +
      `&to_time=${toTime}` +
      `&interval=${interval}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(await res.text());

    const json = await res.json(); // [{time, NIFTY}, …]

    return {
      name: label,
      data: json.map(p => ({
        x: `${dateStr}T${p.time}`,
        y: p.NIFTY
      }))
    };
  };

  const loadChart = async () => {
    if (!date) return;
    if (toTime <= fromTime) {
      alert("To-time must be after From-time");
      return;
    }

    setSeries([]);

    try {
      const data = await fetchSeries(interval, interval);
      setSeries([data]);
    } catch (err) {
      console.error(err);
      alert("Failed to load data – see console");
    }
  };

  const options = {
    chart: { type: "line", zoom: { enabled: true } },
    xaxis: { type: "datetime", labels: { datetimeUTC: false } },
    stroke: { width: 2 },
    title: { text: "NIFTY – Selected Interval", align: "left" }
  };

  return (
    <div>
      <h2>Select Date & Time Range</h2>

      <label>
        Date&nbsp;
        <input
          type="date"
          onChange={e => setDate(new Date(e.target.value))}
        />
      </label>
      &nbsp;&nbsp;
      <label>
        From&nbsp;
        <input
          type="time"
          step="1"
          value={fromTime}
          onChange={e => setFromTime(e.target.value.length === 5 ? e.target.value + ":00" : e.target.value)}
        />
      </label>
      &nbsp;&nbsp;
      <label>
        To&nbsp;
        <input
          type="time"
          step="1"
          value={toTime}
          onChange={e => setToTime(e.target.value.length === 5 ? e.target.value + ":00" : e.target.value)}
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
      <button onClick={loadChart} disabled={!date}>
        Plot Chart
      </button>

      {series.length > 0 && (
        <ReactApexChart
          options={options}
          series={series}
          type="line"
          height={500}
        />
      )}
    </div>
  );
}
