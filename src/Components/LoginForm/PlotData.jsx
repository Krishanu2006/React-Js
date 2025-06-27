import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";  // <– must have this line

export default function DateSelector() {
  const [selected, setSelected] = useState(null);

  return (
    <div>
      <h2>Select Date</h2>
      <DatePicker
        selected={selected}
        onChange={(d) => setSelected(d)}
        dateFormat="yyyy-MM-dd"
        placeholderText="YYYY-MM-DD"
      />
    </div>
  );
}
