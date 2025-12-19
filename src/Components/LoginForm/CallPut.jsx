import React, { useEffect, useState } from "react";
import axios from "axios";
import "./CallPut.css";

const CallPut = () => {
  const [data, setData] = useState(null)
  const [date, setDate] = useState("2024-01-01");
  const [expiry, setExpiry] = useState(7)
  useEffect(() => {
    axios
      .get(`${process.env.REACT_APP_BACKEND_URL}/call-put`, {
        params: {
          date: date,
          strike_price: 21700,
          expiry_time: expiry,
        },
      })
      .then((res) => setData(res.data))
      .catch((err) => console.error(err));
  }, [date,expiry]);

  if (!data) return <div style={{ padding: 20 }}>Loading option chain…</div>;

  const spot = data.spot;

  return (
    <div className="callput-container">
      <div className="callput-header">
        <div><b>NIFTY</b> {data.spot.toFixed(2)}</div>
        <div>VIX {(data.volatility * 100).toFixed(2)}</div>
        <div className="header-item">
          <label>DATE</label>
          <input type="date"
            value={date}
            min="2024-01-01"
            max="2024-12-31"
            onChange={(e)=>setDate(e.target.value)}
          />
        </div>
        <div className="header-item">
          <label>EXPIRY TIME</label>
          <select value={expiry} onChange={(e)=>setExpiry(Number(e.target.value))}>
            <option value={6}>6 Days</option>
            <option value={13}>13 Days</option>
            <option value={20}>20 Days</option>
            <option value={27}>27 Days</option>
            <option value={34}>34 Days</option>
            <option value={41}>41 Days</option>
            <option value={48}>48 Days</option>
            <option value={55}>55 Days</option>
            <option value={62}>62 Days</option>
            <option value={69}>69 Days</option>
            <option value={76}>76 Days</option>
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
              <tr key={row.strike} className={isATM ? "atm-row" : ""}>
                <td className="call-cell">{row.call.toFixed(2)}</td>
                <td className="strike-cell">{row.strike}</td>
                <td className="put-cell">{row.put.toFixed(2)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default CallPut;
