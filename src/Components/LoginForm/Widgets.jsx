import React, { useState } from "react";
import axios from "axios";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer
} from "recharts";

const NiftyPlot = () => {
  const [date, setDate] = useState("");
  const [fromTime, setFromTime] = useState("");
  const [interval, setInterval] = useState("1min");
  const [data, setData] = useState([]);

  const fetchData = async () => {
    try {
      const res = await axios.get("http://localhost:8001/nifty-range", {
        params: {
          date: date,
          from_time: fromTime + ":00", // convert "09:15" → "09:15:00"
          interval: interval
        },
      });
      console.log("API Data:", res.data);
      setData(res.data);
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h2>NIFTY Interval Chart</h2>

      <label>Date:</label>
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />

      <label>From Time:</label>
      <input type="time" value={fromTime} onChange={(e) => setFromTime(e.target.value)} />

      <label>Interval:</label>
      <select value={interval} onChange={(e) => setInterval(e.target.value)}>
        <option value="1sec">1 Second</option>
        <option value="30sec">30 Seconds</option>
        <option value="1min">1 Minute</option>
      </select>

      <button onClick={fetchData} style={{ marginTop: "1rem" }}>
        Fetch & Plot
      </button>

      {Array.isArray(data) && data.length > 0 && (
        <div style={{ width: "100%", height: 300, marginTop: "2rem" }}>
          <ResponsiveContainer>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis domain={["auto", "auto"]} />
              <Tooltip />
              <Line type="monotone" dataKey="NIFTY" stroke="#8884d8" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

    </div>
  );
};

export default NiftyPlot;
