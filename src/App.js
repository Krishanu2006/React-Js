// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginForm from './Components/LoginForm/LoginForm';
import SignUp from './Components/LoginForm/SignUp';
import Layout from './Components/LoginForm/Common';
import Widgets from './Components/LoginForm/Widgets';
import Header from './Components/LoginForm/Header';
import Footer from './Components/LoginForm/Footer'
import DropDown from './Components/LoginForm/DropDown';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginForm />} />
        <Route path="/signup" element={<SignUp />} />
        {/* Authenticated routes */}
        <Route path="/" element={<Layout />}>
          <Route path="/dropdown" element={<DropDown/>} />
          <Route path="/widgets" element={<Widgets />} />
        </Route>
        <Route path='/header' element={<Header/>}/>
        <Route path='/footer' element={<Footer/>}/>
      </Routes>
    </Router>
  );
}

export default App;
