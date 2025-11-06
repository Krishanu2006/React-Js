import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginForm from './Components/LoginForm/LoginForm';
import SignUp from './Components/LoginForm/SignUp';
import Widgets from './Components/LoginForm/Widgets';
import Account from './Components/LoginForm/Account';
import Home from './Components/LoginForm/Home';
import ProtectedRoute from './Components/LoginForm/ProtectedRoute';
import PublicLayout from './Components/Layout/PublicLayout';
import ProtectedLayout from './Components/Layout/ProtectedLayout';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public pages layout */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LoginForm />} />
          <Route path="/signup" element={<SignUp />} />
        </Route>

        {/* Protected pages layout */}
        <Route element={<ProtectedRoute />}>
          <Route element={<ProtectedLayout />}>
            <Route path="/home" element={<Home />} />
            <Route path="/widgets" element={<Widgets />} />
            <Route path="/account" element={<Account />} />
          </Route>
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
