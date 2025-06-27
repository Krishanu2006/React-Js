import React, { useState } from "react";
import ReactApexChart from "react-apexcharts";
import dayjs from "dayjs";

export default function MultiIntervalChart() {
  const [date, setDate] = useState(null);
  const [series, setSeries] = useState([]);

  const fetchSeries = async (interval, label, stepSeconds) => {
    const dateStr = dayjs(date).format("YYYY-MM-DD");

    const start = dayjs(`${dateStr}T09:15:00`);
    const end = dayjs(`${dateStr}T15:30:00`);

    const points = [];

    for (let t = start; t.isBefore(end); t = t.add(stepSeconds, "second")) {
      const timeStr = t.format("HH:mm:ss");

      const url = `http://localhost:8001/nifty-range?date=${dateStr}&from_time=${timeStr}&interval=${interval}`;

      try {
        const res = await fetch(url);
        const json = await res.json();

        if (json.length > 0) {
          points.push({
            x: `${dateStr}T${json[0].time}`,
            y: json[0].NIFTY
          });
        }
      } catch (err) {
        console.error(`Failed for ${interval} at ${timeStr}`, err);
      }
    }

    return {
      name: label,
      data: points
    };
  };

  const loadChart = async () => {
    if (!date) return;

    setSeries([]); // Clear chart

    const all = await Promise.all([
      fetchSeries("1sec", "1 sec", 1),
      fetchSeries("30sec", "30 sec", 30),
      fetchSeries("1min", "1 min", 60),
      fetchSeries("5min", "5 min", 300)
    ]);

    setSeries(all);
  };

  const options = {
    chart: {
      type: "line",
      zoom: { enabled: true }
    },
    xaxis: {
      type: "datetime",
      labels: { datetimeUTC: false }
    },
    stroke: { width: 2 },
    title: {
      text: "NIFTY – Multiple Intervals",
      align: "left"
    }
  };

  return (
    <div>
      <h2>Select date to show 4 intervals</h2>
      <input
        type="date"
        onChange={(e) => setDate(new Date(e.target.value))}
      />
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
