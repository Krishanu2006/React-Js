'use client'
import React, { useState, useEffect } from "react"
import { AgGridReact } from "ag-grid-react"
import ReactApexChart from "react-apexcharts"
import { useNavigate } from "react-router-dom"
import {
  ModuleRegistry,
  AllCommunityModule,
} from "ag-grid-community"
import "./Home.css"
import "ag-grid-community/styles/ag-theme-alpine.css"

ModuleRegistry.registerModules([AllCommunityModule])

const Home = () => {
  const [rowData, setRowData] = useState([])
  const [selectedIndustry, setSelectedIndustry] = useState("")
  const [chartType, setChartType] = useState("industry")
  const [pieData, setPieData] = useState()
  const [industries, setIndustries] = useState([])
  const [pieTitle, setPieTitle] = useState("Industrywise Weight")
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const res = await fetch(`${process.env.REACT_APP_BACKEND_URL}/me`, {
        credentials: "include",
      });
      const data = await res.json();
      if (!data.logged_in) navigate("/");
    };
    checkAuth();
  }, [navigate]);

  const columnDefs = [
    { field: "sl_no", headerName: "Sl. No.", sortable: true },
    { field: "company", headerName: "Company", sortable: true },
    { field: "industry", headerName: "Industry", sortable: true },
    { field: "market_cap", headerName: "Market Cap", sortable: true },
    { field: "symbol", headerName: "Symbol", sortable: true },
    { field: "weightage", headerName: "Weightage", sortable: true }
  ]

  const getIndustryWiseWeight = (data) => {
    const map = {}
    data.forEach(item => {
      const industry = item.industry
      const weight = parseFloat(item.weightage.replace("%", ""))
      map[industry] = (map[industry] || 0) + weight
    })
    return map
  }
  const getCompanyWise = () => {
    if (!selectedIndustry) {
      alert("Please Select an Industry")
      return
    }
    const companydata = rowData.filter(item => item.industry === selectedIndustry).map(item => ({
      name: item.company,
      y: parseFloat(item.weightage)
    }))
  }

  // Fetch data from backend once
  useEffect(() => {
    fetch(`${process.env.REACT_APP_BACKEND_URL}/nifty`)
      .then(res => res.json())
      .then(data => {
        setRowData(data.data)

        const uniqueIndustries = [...new Set(data.data.map(item => item.industry))]
        setIndustries(uniqueIndustries)
      })

      .catch(err => console.error("Fetch error:", err))
  }, [])

  return (
    <div className="home-container">
      <h2 style={{ textAlign: "center", marginBottom: "10px" }}>
        NIFTY Companies Table
      </h2>

      <div className="ag-theme-alpine" style={{ width: "100%", height: "600px" }}>
        <AgGridReact
          rowData={rowData}
          columnDefs={columnDefs}
          onRowClicked={(params) => setSelectedIndustry(params.data.industry)}
          onGridReady={(params) => params.api.sizeColumnsToFit()}
        />
      </div>
      <div className="chart">

        {/* Chart Type Dropdown */}
        <select className="chartDropdown" value={chartType} onChange={(e) => setChartType(e.target.value)}>
          <option value="industry">Industry Wise</option>
          <option value="company">Company Wise</option>
        </select>

        {/* Show Industry Dropdown Only For Company Wise */}
        {chartType === "company" && (
          <select className="chartDropdown"
            value={selectedIndustry}
            onChange={(e) => setSelectedIndustry(e.target.value)}
          >
            <option value="">Select Industry</option>
            {industries.map((ind, index) => (
              <option key={index} value={ind}>{ind}</option>
            ))}
          </select>
        )}

        <button className="btn" onClick={() => {
          if (chartType === "industry") {
            const industryData = getIndustryWiseWeight(rowData)
            setPieData([...Object.keys(industryData).map(name => ({
              name,
              y: industryData[name]
            }))])
            setPieTitle("Industry wise Weightage Distribution")
          }
          else {
            if (!selectedIndustry) {
              alert("Please select an Industry")
              return
            }
            const companydata = rowData.filter(item => item.industry === selectedIndustry).map(item => ({
              name: item.company,
              y: parseFloat(item.weightage.replace("%", ""))
            }))
            setPieData([...companydata])
            setPieTitle(`${selectedIndustry} - Company Wise Distribution`)
          }
        }}>
          Apply
        </button>
        {pieData && (
          <div className="chart-container">
            <ReactApexChart
              key={JSON.stringify(pieData)}
              type="pie"
              width="500"
              height="450"
              series={pieData.map(item => item.y)}
              options={{
                title: {
                  text: pieTitle,
                  align: "center",
                  style: { fontSize: "18px" }
                },
                labels: pieData.map(item => item.name),
                legend: { position: "bottom" },
                tooltip: {
                  y: {
                    formatter: (value) => `${value.toFixed(2)}%`
                  }
                }
              }}
            />
          </div>
        )}
      </div>
    </div >
  )
}

export default Home
