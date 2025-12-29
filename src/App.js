import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import LoginForm from './Components/LoginForm/LoginForm';
import SignUp from './Components/LoginForm/SignUp';
import Widgets from './Components/LoginForm/Widgets';
import Account from './Components/LoginForm/Account';
import Home from './Components/LoginForm/Home';
import ProtectedRoute from './Components/LoginForm/ProtectedRoute';
import PublicLayout from './Components/Layout/PublicLayout';
import ProtectedLayout from './Components/Layout/ProtectedLayout';
import CallPut from './Components/LoginForm/CallPut';
import Strategy from './Components/LoginForm/Strategy';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public layout */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LoginForm />} />
          <Route path="/signup" element={<SignUp />} />
        </Route>

        {/* Protected layout */}
        <Route element={<ProtectedRoute />}>
          <Route element={<ProtectedLayout />}>
            <Route path="/home" element={<Home />} />
            <Route path="/widgets" element={<Widgets />} />
            <Route path="/account" element={<Account />} />
            <Route path='/callput' element={<CallPut/>}/>
            <Route path='/strategy' element={<Strategy/>}/>
          </Route>
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
