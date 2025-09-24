'use client'
import React, { useState, useEffect } from "react"
import { AgGridReact } from "ag-grid-react"
import {
  ModuleRegistry,
  AllCommunityModule,
  themeAlpine,
  themeBalham,
  themeMaterial,
  themeQuartz,
} from "ag-grid-community"
import { SideBarModule, ColumnsToolPanelModule, FiltersToolPanelModule } from "ag-grid-enterprise";  // ✅ needed for sidebar
import DropDown from "./DropDown"
import Footer from "./Footer"
import "./Home.css"

// ✅ Import grid CSS (required for sidebar to render)
import "ag-grid-community/styles/ag-grid.css"
import "ag-grid-community/styles/ag-theme-quartz.css"

// ✅ Register required modules
ModuleRegistry.registerModules([
  AllCommunityModule,
  SideBarModule,
  ColumnsToolPanelModule,  // ✅ for "Columns" panel
  FiltersToolPanelModule,  // ✅ for "Filters" panel
]);

// ✅ Themes
const themes = [
  { id: "themeQuartz", theme: themeQuartz },
  { id: "themeBalham", theme: themeBalham },
  { id: "themeMaterial", theme: themeMaterial },
  { id: "themeAlpine", theme: themeAlpine },
]

const Home = () => {
  const [rowData, setRowData] = useState([])
  const [theme, setTheme] = useState(themes[0]) // ✅ default theme

  const [columnDefs] = useState([
    { field: "sl_no", headerName: "Sl. No.", sortable: true, filter: "agNumberColumnFilter" },
    { field: "company", headerName: "Company", sortable: true, filter: true },
    { field: "industry", headerName: "Industry", sortable: true, filter: true },
    { field: "market_cap", headerName: "Market Cap", sortable: true, filter: "agNumberColumnFilter" },
    { field: "symbol", headerName: "Symbol", sortable: true, filter: true },
    { field: "weightage", headerName: "Weightage", sortable: true, filter: "agNumberColumnFilter" },
  ])

  useEffect(() => {
    fetch("http://localhost:8000/nifty")
      .then(res => res.json())
      .then(data => {
        console.log("Fetched data:", data)
        setRowData(data.data)
      })
      .catch(err => console.error("Fetch error:", err))
  }, [])

  return (
    <div className="home-container">
      <div className="header">
        <DropDown />
      </div>

      {/* ✅ Theme selector */}
      <div className="theme-selector">
        <label style={{ marginRight: 10 }}>Theme:</label>
        <ThemeSelector options={themes} value={theme} setValue={setTheme} />
      </div>

      {/* ✅ Grid with sidebar */}
      <div style={{ height: 600, width: "100%" }}>
        <AgGridReact
          theme={theme.theme}
          rowData={rowData}
          columnDefs={columnDefs}
          animateRows={true}
          sideBar={{
            position: "right", // ✅ sidebar on right
            toolPanels: [
              {
                id: "columns",
                labelDefault: "Columns",
                labelKey: "columns",
                iconKey: "columns",
                toolPanel: "agColumnsToolPanel",
              },
              {
                id: "filters",
                labelDefault: "Filters",
                labelKey: "filters",
                iconKey: "filter",
                toolPanel: "agFiltersToolPanel",
              },
            ],
            defaultToolPanel: "columns", // ✅ open columns by default
          }}
        />
      </div>

      <div className="footer">
        <Footer />
      </div>
    </div>
  )
}

// ✅ Theme dropdown
const ThemeSelector = ({ options, value, setValue }) => (
  <select
    onChange={(e) =>
      setValue(options.find((t) => t?.id === e.currentTarget.value) || null)
    }
    value={value?.id}
    style={{ marginBottom: 10, padding: 5 }}
  >
    {options.map((option, i) => (
      <option key={i} value={option?.id}>
        {option?.id}
      </option>
    ))}
  </select>
)

export default Home
