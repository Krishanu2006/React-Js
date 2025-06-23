import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css"
import { useState } from "react";
import { isWeekend, setHours, setMinutes, setSeconds, addMinutes, isAfter } from "date-fns";


function ReactDatePicker() {
  const [selectedDate, setSelectedDate] = useState(null);

  const handleDateChange = (date) =>{
        setSelectedDate(date);
    };
  const minDate = new Date("2024-01-01");
  const maxDate = new Date("2024-12-31");

  const filterWeekends = (date) => !isWeekend(date);

  // Generate allowed times between 9:15 AM and 3:30 PM in 15-min intervals
  const generateTimesBetween = (baseDate) => {
    const start = setSeconds(setMinutes(setHours(new Date(baseDate), 9), 15), 0);  // 9:15 AM
    const end = setSeconds(setMinutes(setHours(new Date(baseDate), 15), 30), 0);   // 3:30 PM

    const times = [];
    let current = new Date(start);
    while (!isAfter(current, end)) {
      times.push(new Date(current));
      current = addMinutes(current, 1); // You can change interval here
    }

    return times;
  };

   const allowedTimes = generateTimesBetween(selectedDate || new Date());



    return(
        <div>
            <h1>Hello Date Picker</h1>
            <DatePicker
            selected={selectedDate}
            onChange={handleDateChange}
            dateFormat="yyyy/MM/dd h:mm aa"
            minDate={minDate}
            maxDate={maxDate}
            filterDate={filterWeekends}
            showTimeSelect
            timeIntervals={1}
            includeTimes={allowedTimes}
            placeholderText="Select date and time"
            />

        </div>

        
    )
}

export default ReactDatePicker