import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginForm from './Components/LoginForm/LoginForm';
import SignUp from './Components/LoginForm/SignUp';
import DropDown from './Components/LoginForm/DropDown';
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginForm />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/dropdown" element={<DropDown/>}/>
      </Routes>
    </Router>
  );
}

export default App;
