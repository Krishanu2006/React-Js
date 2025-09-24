// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginForm from './Components/LoginForm/LoginForm';
import SignUp from './Components/LoginForm/SignUp';
import Widgets from './Components/LoginForm/Widgets';
import Header from './Components/LoginForm/Header';
import Footer from './Components/LoginForm/Footer';
import DropDown from './Components/LoginForm/DropDown';
import ProtectedRoute from './Components/LoginForm/ProtectedRoute';
import Account from './Components/LoginForm/Account';
import Home from './Components/LoginForm/Home';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LoginForm />} />
        <Route path="/signup" element={<SignUp />} />

        {/* Protected routes wrapper */}
        <Route element={<ProtectedRoute />}>
          <Route path='/home' element={<Home/>}/>
          <Route path="/dropdown" element={<DropDown />} />
          <Route path="/widgets" element={<Widgets />} />
          <Route path='/account' element={<Account/>}/>
          <Route path="/header" element={<Header />} />
          <Route path="/footer" element={<Footer />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
