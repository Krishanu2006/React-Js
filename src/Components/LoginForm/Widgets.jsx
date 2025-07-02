
import React, { useState } from "react";
import ReactApexChart from "react-apexcharts";
import dayjs from "dayjs";

export default function MultiIntervalChart() {
  const [date, setDate] = useState(null);      // JS Date obj
  const [fromTime, setFromTime] = useState("09:15");   // HH:MM
  const [toTime, setToTime] = useState("15:30");   // HH:MM
  const [series, setSeries] = useState([]);

  // ───────────────── fetch points for ONE interval ─────────────────── //
  const fetchSeries = async (interval, label) => {
    const dateStr = dayjs(date).format("YYYY-MM-DD");
    const url =
      `http://localhost:8001/nifty-range` +
      `?date=${dateStr}` +
      `&from_time=${fromTime.length === 5 ? fromTime + ':00' : fromTime}` +
      `&to_time=${toTime.length === 5 ? toTime + ':00' : toTime}` +
      `&interval=${interval}`;

    const res = await fetch(url);
    if (!res.ok)
      throw new Error(await res.text());
    const json = await res.json();          // [{time, NIFTY}, …]

    return {
      name: label,
      data: json.map(p => ({
        x: `${dateStr}T${p.time}`,
        y: p.NIFTY
      }))
    };
  };

  // ───────────────────────── load four traces ──────────────────────── //
  const loadChart = async () => {
    if (!date) return;
    if (toTime <= fromTime) {
      alert("to-time must be after from-time");
      return;
    }
    setSeries([]);

    try {
      const all = await Promise.all([
        fetchSeries("1sec", "1 sec"),
        fetchSeries("30sec", "30 sec"),
        fetchSeries("1min", "1 min"),
        fetchSeries("5min", "5 min")
      ]);
      setSeries(all);
    } catch (err) {
      console.error(err);
      alert("Failed to load data – see console");
    }
  };

  // ───────────────────────── Apex options ──────────────────────────── //
  const options = {
    chart: { type: "line", zoom: { enabled: true } },
    xaxis: { type: "datetime", labels: { datetimeUTC: false } },
    stroke: { width: 2 },
    title: { text: "NIFTY – Multiple intervals", align: "left" }
  };

  // ──────────────────────────── UI ──────────────────────────────────── //
  return (
    <div>
      <h2>Select date & time-range</h2>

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
          onChange={e => setFromTime(e.target.value)}
        />
      </label>
      &nbsp;&nbsp;
      <label>
        To&nbsp;
        <input
          type="time"
          step="1"
          value={toTime}
          onChange={e => setToTime(e.target.value)}
        />
      </label>
      &nbsp;&nbsp;
      <button onClick={loadChart} disabled={!date}>
        Plot chart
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
