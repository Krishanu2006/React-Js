
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginForm from './Components/LoginForm/LoginForm';
import SignUp from './Components/LoginForm/SignUp';
import DropDown from './Components/LoginForm/DropDown';
import Widgets from './Components/LoginForm/Widgets';
import "react-datepicker/dist/react-datepicker.css";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginForm />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/dropdown" element={<DropDown/>}/>
        <Route path="/widgets" element={<Widgets/>}/>
      </Routes>
    </Router>
  );
}

export default App;
