import { useEffect, useState } from "react";
import axios from "axios";
import "./Strategy.css";
import noTrading from "../assets/no-trade.png";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Area,
  ReferenceArea
} from "recharts";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";
import { type } from "@testing-library/user-event/dist/type";

const LOT_SIZE = 65;

const Strategy = () => {
  const BACKEND = process.env.REACT_APP_BACKEND_URL;

  const [date, setDate] = useState("2024-01-01");
  const [niftyData, setNiftyData] = useState(null);
  const [view, setView] = useState("EMPTY");
  const [optionChain, setOptionChain] = useState([]);
  const [loading, setLoading] = useState(false);
  const [trades, setTrades] = useState([]);
  const [totalPremium, setTotalPremium] = useState(0);
  const [payoffChartData, setPayoffChartData] = useState([]);
  const [expiryDates, setExpiryDates] = useState([]);
  const [xDomain, setXDomain] = useState(["dataMin", "dataMax"]);
  const [refAreaLeft, setRefAreaLeft] = useState(null);
  const [refAreaRight, setRefAreaRight] = useState(null);
  const [value, setValue] = useState(0);
  const [netPrice, setNetPrice] = useState(0);
  const [netPremium, setNetPremium] = useState(0);


  /* -------------------- HELPERS -------------------- */

  const getExpiryDays = (expiry) =>
    Math.max(
      1,
      Math.ceil((new Date(expiry) - new Date(date)) / (1000 * 60 * 60 * 24))
    );

  const formatDate = (d) =>
    new Date(d).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });

  /* -------------------- FETCH NIFTY -------------------- */

  useEffect(() => {
    axios
      .get(`${BACKEND}/nifty-date-price`, { params: { date } })
      .then(res => setNiftyData(res.data))
      .catch(console.error);
  }, [date]);

  /* -------------------- EXPIRIES -------------------- */

  const getNextExpiry = (base) => {
    const baseDate = new Date(base);
    const expiries = [];

    let d = new Date(baseDate);
    d.setDate(d.getDate() + ((2 + 7 - d.getDay()) % 7 || 7));
    for (let i = 0; i < 5; i++) {
      expiries.push(new Date(d));
      d.setDate(d.getDate() + 7);
    }

    const uniq = {};
    expiries.forEach(e => e > baseDate && (uniq[e.toDateString()] = e));
    return Object.values(uniq).sort((a, b) => a - b);
  };

  useEffect(() => {
    setExpiryDates(getNextExpiry(date));
  }, [date]);

  /* -------------------- OPTION CHAIN -------------------- */

  const fetchOptionChain = async (expiryDays) => {
    setLoading(true);
    try {
      const res = await axios.get(`${BACKEND}/call-put`, {
        params: {
          date,
          strike_price: Math.round(niftyData.spot_price / 50) * 50,
          expiry_time: expiryDays
        }
      });
      setOptionChain(res.data.call_put);
      return res.data.call_put;
    } finally {
      setLoading(false);
    }
  };

  const selectStrike = async (row, option_type, side) => {
    const expiry = expiryDates[0].toISOString();
    const expiryDays = getExpiryDays(expiry);

    const chain = await fetchOptionChain(expiryDays);
    const fresh = chain.find(r => r.strike === row.strike);

    const price = option_type === "CE" ? fresh.call : fresh.put;

    setTrades(prev => [
      ...prev,
      {
        strike: row.strike,
        option_type,
        side,
        lot: 1,
        expiry,
        call: fresh.call,
        put: fresh.put,
        price
      }
    ]);

    setView("STRATEGY");
  };



  /* -------------------- PAYOFF (EXPIRY) -------------------- */

  const calculateExpiryPayoff = async () => {
    if (!trades.length) return;

    const res = await axios.post(`${BACKEND}/strategy-expiry-payoff`, {
      date,
      slider_days: value,
      legs: trades.map(t => ({
        strike: t.strike,
        expiry_days: getExpiryDays(t.expiry),
        option_type: t.option_type,
        side: t.side,
        lot: t.lot
      }))
    });

    setPayoffChartData(
      res.data.spot_prices.map((s, i) => ({
        spot: s,
        pnl: res.data.payoff[i]
      }))
    );
    let price = 0;
    let premium = 0;
    trades.forEach(
      t => {
        const direction = t.side === "Buy" ? 1 : -1;
        price += direction * t.price;
        premium += direction * t.price * LOT_SIZE * t.lot;
      }
    )
    setNetPrice(price);
    setNetPremium(premium);
  };
  const updateTrade = (index, changes) => {
    setTrades(prev =>
      prev.map((t, i) => (i === index ? { ...t, ...changes } : t))
    );
  };

  const deleteTrade = (index) => {
    setTrades(prev => {
      const updated = prev.filter((_, i) => i !== index);

      // if all trades are deleted → full reset
      if (updated.length === 0) {
        setOptionChain([]);
        setPayoffChartData([]);
        setNetPrice(0);
        setNetPremium(0);
        setView("EMPTY");
      }

      return updated;
    });
  };
  const onMouseDown = (e) => {
    if (e && e.activeLabel !== undefined) {
      setRefAreaLeft(e.activeLabel);
    }
  };

  const onMouseMove = (e) => {
    if (refAreaLeft !== null && e && e.activeLabel !== undefined) {
      setRefAreaRight(e.activeLabel);
    }
  };

  const onMouseUp = () => {
    if (
      refAreaLeft !== null &&
      refAreaRight !== null &&
      refAreaLeft !== refAreaRight
    ) {
      const left = Math.min(refAreaLeft, refAreaRight);
      const right = Math.max(refAreaLeft, refAreaRight);

      setXDomain([left, right]);
    }

    setRefAreaLeft(null);
    setRefAreaRight(null);
  };
  const resetZoom = () => { setRefAreaLeft(null); setRefAreaRight(null); setXDomain(["dataMin", "dataMax"]); };
  const changeStrike = async (index, diff) => {
    const trade = trades[index];
    const newStrike = trade.strike + diff;
    const expiryDays = getExpiryDays(trade.expiry);

    const chain = await fetchOptionChain(expiryDays);
    const row = chain.find(r => r.strike === newStrike);

    if (!row) return;

    updateTrade(index, {
      strike: newStrike,
      price: trade.option_type === "CE" ? row.call : row.put,
      call: row.call,
      put: row.put
    });
  };


  /* -------------------- PAYOFF (MTM) -------------------- */

  const calculateMTMPayoff = async () => {
    if (!trades.length) return;

    const res = await axios.post(`${BACKEND}/strategy-mtm-payoff`, {
      date,
      slider_days: value,
      legs: trades.map(t => ({
        strike: t.strike,
        expiry_days: getExpiryDays(t.expiry),
        option_type: t.option_type,
        side: t.side,
        lot: t.lot
      }))
    });

    setPayoffChartData(prev =>
      prev.map((p, i) => ({
        ...p,
        bs: res.data.mtm_payoff[i]
      }))
    );
  };

  /* -------------------- EFFECTS -------------------- */

  useEffect(() => {
    if (trades.length) {
      calculateExpiryPayoff();
      setView("STRATEGY");
    } else {
      setPayoffChartData([]);
      setTotalPremium(0);
      setView("EMPTY");
    }
  }, [trades]);

  useEffect(() => {
    if (trades.length) calculateMTMPayoff();
  }, [value, trades]);

  /* -------------------- SLIDER RANGE -------------------- */
  const MS_PER_DAY = 1000 * 60 * 60 * 24;

  const daysBetween = (from, to) =>
    Math.max(0, Math.floor((new Date(to) - new Date(from)) / MS_PER_DAY));

  const maxDays =
    trades.length > 0
      ? Math.min(...trades.map(t => getExpiryDays(t.expiry)))
      : 0;

  useEffect(() => {
    setValue(v => Math.min(v, maxDays));
  }, [maxDays]);

  const earlierExpiry =
    trades.length > 0 ?
      new Date(new Date(date).getTime() + maxDays * MS_PER_DAY) :
      null;
  /* -------------------- UI -------------------- */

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
            <table className="option-chain-table">
              <thead>
                <tr>
                  <th>CE Price</th>
                  <th>Buy</th>
                  <th>Sell</th>
                  <th>Strike</th>
                  <th>Buy</th>
                  <th>Sell</th>
                  <th>PE Price</th>
                </tr>
              </thead>

              <tbody>
                {optionChain.map(row => (
                  <tr key={row.strike}>
                    {/* CE */}
                    <td>{row.call.toFixed(2)}</td>

                    <td>
                      <button className="strategy__btn" onClick={() => selectStrike(row, "CE", "Buy")}>
                        Buy
                      </button>
                    </td>

                    <td>
                      <button className="strategy__btn" onClick={() => selectStrike(row, "CE", "Sell")}>
                        Sell
                      </button>
                    </td>

                    {/* Strike */}
                    <td><b>{row.strike}</b></td>

                    {/* PE */}
                    <td>
                      <button className="strategy__btn" onClick={() => selectStrike(row, "PE", "Buy")}>
                        Buy
                      </button>
                    </td>

                    <td>
                      <button className="strategy__btn" onClick={() => selectStrike(row, "PE", "Sell")}>
                        Sell
                      </button>
                    </td>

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

                    <td>
                      <div className="strike-control">
                        <button className="strategy__btn" onClick={() => changeStrike(i, -50)}>-</button>
                        <span>{t.strike}</span>
                        <button className="strategy__btn" onClick={() => changeStrike(i, 50)}>+</button>
                      </div>
                    </td>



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
                        className="strategy__delete"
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


        {trades.length > 0 && (
          <div className="left-down">
            <div>
              <b>Price :</b>{" "}
              {netPrice >= 0 ? "Pay" : "Receive"}{" "}
              {Math.abs(netPrice).toFixed(2)}
            </div>
            <div>
              <b>Premium: </b>{" "}
              {netPremium >= 0 ? "Pay" : "Receive"}{" "}
              {Math.abs(netPremium).toFixed(2)}
            </div>
          </div>
        )
        }
      </div>

      <div className="strategy-right">
        {payoffChartData.length > 0 && (
          <>
            <ResponsiveContainer width="100%" height={380}>
              <LineChart
                key={xDomain.join("-")}
                data={payoffChartData}
                onMouseDown={onMouseDown}
                onMouseMove={onMouseMove}
                onMouseUp={onMouseUp}
              >
                <XAxis
                  dataKey="spot"
                  type="number"
                  domain={xDomain}
                  allowDataOverflow={true}
                />
                <YAxis />
                {refAreaLeft && refAreaRight && (
                  <ReferenceArea
                    x1={refAreaLeft}
                    x2={refAreaRight}
                    strokeOpacity={0.3}
                  />
                )}

                <Tooltip 
                  formatter={(value)=>
                    typeof value === "number" ? value.toFixed(2):value
                  }
                />
                <ReferenceLine y={0} stroke="#999" />
                <Line dataKey="pnl" dot={false} strokeWidth={2} />
                <Line dataKey="bs" dot={false} stroke="green" strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
            <button className="zoom-reset-btn" onClick={resetZoom}>
              Reset Zoom
            </button>


            <div style={{ width: 420, margin: "30px auto" }}>
              <Slider min={0} max={maxDays} value={value} onChange={setValue} />
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>{formatDate(date)}</span>
                <span>{earlierExpiry && formatDate(earlierExpiry)}</span>
              </div>
              <p style={{ textAlign: "center", marginTop: 6 }}>
                Selected Date:&nbsp;
                <b>{formatDate(new Date(new Date(date).getTime() + value * MS_PER_DAY))}</b>
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Strategy;