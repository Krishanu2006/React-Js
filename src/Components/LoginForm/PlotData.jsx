// NiftyChart.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";

const NiftyChart = () => {
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    axios.get("http://127.0.0.1:8001/nifty-data")
      .then(res => {
        setChartData(res.data);
      })
      .catch(err => console.error("Failed to fetch data:", err));
  }, []);

  return (
    <LineChart
      width={800}
      height={400}
      data={chartData}
      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
    >
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="time" />
      <YAxis domain={['dataMin', 'dataMax']} />
      <Tooltip />
      <Legend />
      <Line type="monotone" dataKey="NIFTY" stroke="#8884d8" dot={false} />
    </LineChart>
  );
};

export default NiftyChart;
