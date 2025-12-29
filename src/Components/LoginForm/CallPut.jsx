import React, { useEffect, useState } from "react";
import axios from "axios";
import "./CallPut.css";

const CallPut = () => {
  const [data, setData] = useState(null);
  const [date, setDate] = useState("2024-01-01");
  const [expiry, setExpiry] = useState(null);
  const [expiryDates, setExpiryDates] = useState([]);
  useEffect(() => {
    const dates = getNextExpiry(date);
    setExpiryDates(dates);

    if (dates.length > 0) {
      setExpiry(dates[0].toISOString());
    }
  }, [date]);

  useEffect(() => {
    if (!expiry) return;

    const expiryDays = Math.ceil(
      (new Date(expiry) - new Date(date)) / (1000 * 60 * 60 * 24)
    );

    if (expiryDays <= 0) return;

    axios
      .get(`${process.env.REACT_APP_BACKEND_URL}/call-put`, {
        params: {
          date,
          strike_price: 21700,
          expiry_time: expiryDays,
        },
      })
      .then(res => setData(res.data))
      .catch(err => console.error(err));

  }, [date, expiry]);

  const getNextExpiry = (baseDateStr) => {
    const baseDate = new Date(baseDateStr);
    const expires = [];

    // Weekly (Tuesday)
    let d = new Date(baseDate);
    d.setDate(d.getDate() + ((2 + 7 - d.getDay()) % 7 || 7));
    for (let i = 0; i < 5; i++) {
      expires.push(new Date(d));
      d.setDate(d.getDate() + 7);
    }

    const getLastTuesday = (year, month) => {
      const lastDay = new Date(year, month + 1, 0);
      while (lastDay.getDay() !== 2) lastDay.setDate(lastDay.getDate() - 1);
      return lastDay;
    };

    const month = baseDate.getMonth();
    const year = baseDate.getFullYear();

    expires.push(getLastTuesday(year, month));
    expires.push(getLastTuesday(year, month + 1));

    [2, 5, 8, 11].forEach((m) => {
      expires.push(getLastTuesday(year, m));
    });

    const unique = {};
    expires.forEach((d) => {
      if (d > baseDate) unique[d.toDateString()] = d;
    });

    return Object.values(unique).sort((a, b) => a - b);
  };

  useEffect(() => {
    setExpiryDates(getNextExpiry(date));
  }, [date]);

  if (!data) {
    return <div style={{ padding: 20 }}>Loading option chain…</div>;
  }

  const spot = data.spot;

  return (
    <div className="callput-container">
      <div className="callput-header">
        <div>
          <b>NIFTY</b> {data.spot.toFixed(2)}
        </div>

        <div>
          VIX {(data.volatility * 100).toFixed(2)}
        </div>

        <div className="header-item">
          <label>DATE</label>
          <input
            type="date"
            value={date}
            min="2024-01-01"
            max="2024-12-31"
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="header-item">
          <label>EXPIRY TIME</label>
          <select
            value={expiry}
            onChange={(e) => setExpiry(e.target.value)}
          >
            {expiryDates.map((d) => (
              <option
                key={d.toISOString()}
                value={d.toISOString()}
              >
                {d.toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                })}
              </option>
            ))}
          </select>
        </div>
      </div>
      <table className="callput-table">
        <thead>
          <tr>
            <th className="call-head">CALL</th>
            <th className="strike-head">STRIKE</th>
            <th className="put-head">PUT</th>
          </tr>
        </thead>

        <tbody>
          {data.call_put.map((row) => {
            const isATM = Math.abs(row.strike - spot) < 25;

            return (
              <tr
                key={row.strike}
                className={isATM ? "atm-row" : ""}
              >
                <td className="call-cell">
                  {row.call.toFixed(2)}
                </td>

                <td className="strike-cell">
                  {row.strike}
                </td>

                <td className="put-cell">
                  {row.put.toFixed(2)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}; 

export default CallPut;