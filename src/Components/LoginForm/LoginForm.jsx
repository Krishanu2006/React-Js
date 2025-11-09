import React, { useState } from 'react';
import './LoginForm.css';
import { Link, useNavigate } from 'react-router-dom';
import { ColumnGroupService } from 'ag-grid-community';

const LoginForm = () => {
  const [formData, setFormData] = useState({
    username_or_email: '',
    password: '',
  });
  const [errorMassage, setErrorMassage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/login`, {
        method: "POST",
        credentials: "include", // ✅ ensures session cookie is stored
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      console.log("LOGIN RESPONSE:", data);

      if (data.status === 1) {
        // ✅ Optional: Save minimal info in localStorage (for faster UI)
        localStorage.setItem("user", JSON.stringify(data.user));

        // ✅ Check backend session
        const check = await fetch(`${process.env.REACT_APP_BACKEND_URL}/check-session`, {
          credentials: "include",
        });
        const session = await check.json();
        console.log("SESSION CHECK:", session);

        if (session.loggedIn) {
          navigate("/home"); // or "/dropdown" or "/widgets"
        } else {
          alert("Session not created properly. Try again.");
        }
      } else {
        setErrorMassage(data.message);
      }
    } catch (error) {
      console.error(error);
      setErrorMassage("Login failed. Try again.");
    }
  };



  return (
    <>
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
              {errorMassage && (
                <div className="popup">
                  {errorMassage}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default LoginForm;
