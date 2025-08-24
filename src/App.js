// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginForm from './Components/LoginForm/LoginForm';
import SignUp from './Components/LoginForm/SignUp';
import Layout from './Components/LoginForm/Common';
import Widgets from './Components/LoginForm/Widgets';
import Header from './Components/LoginForm/Header';
import Footer from './Components/LoginForm/Footer'

function App() {
  return (
    <Router>
      <Header/>
      <Routes>
        <Route path="/" element={<LoginForm />} />
        <Route path="/signup" element={<SignUp />} />
        {/* Authenticated routes */}
        <Route path="/" element={<Layout />}>
          <Route path="/dropdown" element={<div>Welcome to Dashboard</div>} />
          <Route path="/widgets" element={<Widgets />} />
          {/* Add more nested routes here */}
        </Route>
      </Routes>
      <Footer/>
    </Router>
  );
}

export default App;
