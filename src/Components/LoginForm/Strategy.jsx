import { useEffect, useState } from "react";
import axios from "axios";
import "./Strategy.css";
import noTrading from "../assets/no-trade.png";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Area
} from "recharts";

const Strategy = () => {
  const [date, setDate] = useState("2024-01-01");
  const [niftyData, setNiftyData] = useState(null);
  const [view, setView] = useState("EMPTY");
  const [optionChain, setOptionChain] = useState([]);
  const [loading, setLoading] = useState(false);
  const [trades, setTrades] = useState([]);
  const [totalPremium, setTotalPremium] = useState(0);
  const [payoffChartData, setPayoffChartData] = useState([]);
  const [expiryDates, setExpiryDates] = useState([]);

  useEffect(() => {
    axios
      .get(`${process.env.REACT_APP_BACKEND_URL}/nifty-date-price`, {
        params: { date }
      })
      .then(res => setNiftyData(res.data))
      .catch(console.error);
  }, [date]);

  const getExpiryDays = (expiryDate) =>
    Math.max(
      1,
      Math.ceil(
        (new Date(expiryDate) - new Date(date)) / (1000 * 60 * 60 * 24)
      )
    );

  const fetchOptionChain = async (expiryDays) => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/call-put`,
        {
          params: {
            date,
            strike_price: Math.round(niftyData.spot_price / 50) * 50,
            expiry_time: expiryDays
          }
        }
      );
      setOptionChain(res.data.call_put);
      return res.data.call_put;
    } finally {
      setLoading(false);
    }
  };

  const selectStrike = async (row) => {
    const expiry = expiryDates[0].toISOString();
    const chain = await fetchOptionChain(getExpiryDays(expiry));
    const fresh = chain.find(r => r.strike === row.strike);

    setTrades(prev => [
      ...prev,
      {
        strike: row.strike,
        option_type: "CE",
        side: "Buy",
        lot: 1,
        expiry,
        call: fresh.call,
        put: fresh.put,
        price: fresh.call
      }
    ]);
    setView("STRATEGY");
  };

  const updateTrade = (idx, changes) => {
    setTrades(prev =>
      prev.map((t, i) => (i === idx ? { ...t, ...changes } : t))
    );
  };

  const deleteTrade = (idx) => {
    setTrades(prev => prev.filter((_, i) => i !== idx));
  };

  const getNextExpiry = (baseDateStr) => {
    const baseDate = new Date(baseDateStr);
    const expires = [];

    let d = new Date(baseDate);
    d.setDate(d.getDate() + ((2 + 7 - d.getDay()) % 7 || 7));
    for (let i = 0; i < 5; i++) {
      expires.push(new Date(d));
      d.setDate(d.getDate() + 7);
    }

    const getLastTuesday = (y, m) => {
      const last = new Date(y, m + 1, 0);
      while (last.getDay() !== 2) last.setDate(last.getDate() - 1);
      return last;
    };

    const y = baseDate.getFullYear();
    const m = baseDate.getMonth();

    expires.push(getLastTuesday(y, m));
    expires.push(getLastTuesday(y, m + 1));
    [2, 5, 8, 11].forEach(mm => expires.push(getLastTuesday(y, mm)));

    const uniq = {};
    expires.forEach(e => e > baseDate && (uniq[e.toDateString()] = e));
    return Object.values(uniq).sort((a, b) => a - b);
  };

  useEffect(() => {
    setExpiryDates(getNextExpiry(date));
  }, [date]);

  const calculatePayoff = async () => {
    if (!trades.length) return;

    const res = await axios.post(
      `${process.env.REACT_APP_BACKEND_URL}/strategy-payoff`,
      {
        date,
        legs: trades.map(t => ({
          strike: t.strike,
          expiry_days: getExpiryDays(t.expiry),
          option_type: t.option_type,
          side: t.side,
          lot: t.lot
        }))
      }
    );

    setPayoffChartData(
      res.data.spot_prices.map((s, i) => ({
        spot: s,
        pnl: res.data.payoff[i]
      }))
    );

    setTotalPremium(
      res.data.legs.reduce(
        (sum, l) => sum + l.premium ,
        0
      )
    );
  };

  useEffect(() => {
    if (trades.length) {
      calculatePayoff();
      setView("STRATEGY");
    } else {
      setPayoffChartData([]);
      setTotalPremium(0);
      setView("EMPTY");
    }
  }, [trades]);

  return (
    <div className="strategy-container">
      <div className="strategy-left">
        <div className="left-up">
          <div className="date-group">
            <label>Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="nifty-price">
            <b>NIFTY:</b> {niftyData?.spot_price?.toFixed(2)}
          </div>
        </div>

        {view === "EMPTY" && (
          <div className="empty-state">
            <img src={noTrading} alt="No trade" />
            <button
              onClick={() => {
                fetchOptionChain(getExpiryDays(expiryDates[0].toISOString()));
                setView("OPTION_CHAIN");
              }}
            >
              Build Strategy
            </button>
          </div>
        )}

        {view === "OPTION_CHAIN" && (
          loading ? <p>Loading...</p> :
            <table>
              <thead>
                <tr><th>Call</th><th>Strike</th><th>Put</th></tr>
              </thead>
              <tbody>
                {optionChain.map(row => (
                  <tr key={row.strike} onClick={() => selectStrike(row)}>
                    <td>{row.call.toFixed(2)}</td>
                    <td>{row.strike}</td>
                    <td>{row.put.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
        )}

        {view === "STRATEGY" && trades.length > 0 && (
          <>
            <h3>Strategy</h3>

            <table className="strategy-table">
              <thead>
                <tr>
                  <th>B/S</th>
                  <th>Expiry</th>
                  <th>Strike</th>
                  <th>Type</th>
                  <th>Lots</th>
                  <th>Price</th>
                  <th>Delete</th>
                </tr>
              </thead>

              <tbody>
                {trades.map((t, i) => (
                  <tr key={i}>
                    <td>
                      <select
                        value={t.side}
                        onChange={e => updateTrade(i, { side: e.target.value })}
                      >
                        <option>Buy</option>
                        <option>Sell</option>
                      </select>
                    </td>

                    <td>
                      <select
                        value={t.expiry}
                        onChange={async e => {
                          const newExpiry = e.target.value;
                          const expiryDays = getExpiryDays(newExpiry);
                          const chain = await fetchOptionChain(expiryDays);
                          const row = chain.find(r => r.strike === t.strike);

                          updateTrade(i, {
                            expiry: newExpiry,
                            price: t.option_type === "CE" ? row.call : row.put,
                            call: row.call,
                            put: row.put
                          });
                        }}
                      >
                        {expiryDates.map(d => (
                          <option key={d.toISOString()} value={d.toISOString()}>
                            {d.toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric"
                            })}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td>{t.strike}</td>

                    <td>
                      <select
                        value={t.option_type}
                        onChange={e => {
                          const type = e.target.value;
                          updateTrade(i, {
                            option_type: type,
                            price: type === "CE" ? t.call : t.put
                          });
                        }}
                      >
                        <option>CE</option>
                        <option>PE</option>
                      </select>
                    </td>

                    <td>
                      <select
                        value={t.lot}
                        onChange={e =>
                          updateTrade(i, { lot: Number(e.target.value) })
                        }
                      >
                        {[1, 2, 3, 4, 5].map(l => (
                          <option key={l}>{l}</option>
                        ))}
                      </select>
                    </td>

                    <td>{t.price.toFixed(2)}</td>

                    <td>
                      <button
                        className="delete-btn"
                        onClick={() => deleteTrade(i)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <button
              className="add-leg-btn"
              onClick={async () => {
                const expiryDays = getExpiryDays(trades[0].expiry);
                await fetchOptionChain(expiryDays);
                setView("OPTION_CHAIN");
              }}
            >
              + Add More Options
            </button>
          </>
        )}


        {totalPremium > 0 && (
          <div className="left-down">
            <b>Total Premium:</b> Rupees. {totalPremium.toFixed(2)}
          </div>
        )}
      </div>

      <div className="strategy-right">
        {payoffChartData.length > 0 && (
          <ResponsiveContainer width="90%" height={350}>
            <LineChart data={payoffChartData} margin={{ top: 20, right: 20, left: 50, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="spot" type="number" domain={['dataMin','dataMax']}/>
              <YAxis />
              <Tooltip />
              <ReferenceLine y={0} />
              <ReferenceLine 
                x = {niftyData?.spot_price}
                stroke="red"
                strokeDasharray="4 4"
              />
              <Area dataKey="pnl" />
              <Line dataKey="pnl" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default Strategy;
