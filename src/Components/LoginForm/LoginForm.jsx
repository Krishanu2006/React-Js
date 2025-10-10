import React, { useState } from 'react';
import './LoginForm.css';
import { Link, useNavigate } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

const LoginForm = () => {
  const [formData, setFormData] = useState({
    username_or_email: '',
    password: '',
  });
  const [errorMessage, setErrorMessage] = useState('')
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    console.log("test" ,process.env.REACT_APP_BACKEND_URL)
    const data = await response.json()
    if (data.status===1) {
      localStorage.setItem("isLoggedIn","true")
      localStorage.setItem("token",data.access_token)
      navigate("/home");
    } else {
      setErrorMessage(data.message)
    }
  };

  return (
    <>
      <Header />
      <div className="login-wrapper">
        <div className="login-container">
          {/* Left Section */}
          <div className="login-left">
            <div className="left-content">
              <p className="login-title">
                Trade with Intelligence: Your All-in-One Platform
              </p>
              <span className="login-subtitle">
                From novice investor to seasoned pro, we empower your trading journey with
                AI-driven insights, powerful tools, and a supportive community.
              </span>
              <div className="image-container">
                <img
                  src="https://img.freepik.com/free-vector/hand-drawn-stock-market-concept-with-analysts_23-2149163670.jpg"
                  alt="Stock Market Illustration"
                />
              </div>
            </div>
          </div>

          {/* Right Section */}
          <div className="login-right">
            <div className="login-box">
              <form onSubmit={handleSubmit}>
                <h1>Login</h1>

                <div className="input-box">
                  <input
                    type="text"
                    name="username_or_email"
                    value={formData.username_or_email}
                    placeholder="username or email"
                    required
                    onChange={handleChange}
                  />
                </div>

                <div className="input-box">
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    placeholder="password"
                    required
                    onChange={handleChange}
                  />
                </div>

                <div className="remember-forgot">
                  <label>
                    <input type="checkbox" /> Remember me
                  </label>
                  <Link to="/forgot-password">Forgot Password</Link>
                </div>

                <button type="submit">Login</button>

                <div className="register-link">
                  <p>Don't have an account?</p>
                  <Link to="/signup">Sign up</Link>
                </div>
              </form>
              {errorMessage && (
                <div className="popup">
                  {errorMessage}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default LoginForm;
