
import React, { useState } from 'react';
import './SignUp.css';
import { useNavigate } from 'react-router-dom';

const SignUp = () => {
  const navigate = useNavigate();
  const [emailExists, setEmailExists] = useState(false);
  const [usernameExists, setUsernameExists] = useState(false);
  const [usernameEdited, setUsernameEdited] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMismatch, setPasswordMismatch] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    fname: '',
    lname: '',
    email: '',
    password: '',
    username: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => {
      // If user is typing in the email field
      if (name === 'email') {
        const usernameFromEmail = value.split('@')[0].trim();
        return {
          ...prev,
          email: value,
          // Only auto-fill if username has not been edited manually
          username: usernameEdited ? prev.username : usernameFromEmail,
        };
      }

      // If user is typing in the username field
      if (name === 'username') {
        setUsernameEdited(true); // mark as manually edited
      }

      return {
        ...prev,
        [name]: value,
      };
    });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== confirmPassword) {
      setPasswordMismatch(true);
      return;
    } else {
      setPasswordMismatch(false);
    }
    const response = await fetch("http://localhost:8000/register", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });
    const data = await response.json();
    console.log(data); // For debugging

    if (data.status === 0) {
      setShowModal(true);

      if (data.message.includes("Email") && data.message.includes("Username")) {
        setEmailExists(true);
        setUsernameExists(true);
      } else if (data.message.includes("Email")) {
        setEmailExists(true);
        setUsernameExists(false);
      } else if (data.message.includes("Username")) {
        setEmailExists(false);
        setUsernameExists(true);
      } else {
        setEmailExists(false);
        setUsernameExists(false);
      }

    } else if (data.status === 1) {
      setShowModal(false);
      navigate('/Dropdown');
    } else {
      alert("Unexpected error");
    }

  };

  return (
    <div className='container'>
      <form onSubmit={handleSubmit}>
        <h1>Sign Up</h1>

        <div className="input-box">
          <input
            type="text"
            name="fname"
            placeholder="First Name"
            value={formData.fname}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="lname"
            placeholder="Last Name"
            value={formData.lname}
            onChange={handleChange}
            required
          />
        </div>

        <div className="input-Box">
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            required
          />
        </div>

        <div className="inputBox">
          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="inputbox">
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>

        <div className="acceptpolicy">
          <label>
            <input type="checkbox" required />
            I accept the Terms of Use & Privacy Policy
          </label>
        </div>

        {showModal && (
          <div className="error-message" style={{ color: 'red', marginTop: '10px' }}>
            {emailExists && usernameExists && <div>Both email and username already exist!</div>}
            {emailExists && !usernameExists && <div>Email already exists!</div>}
            {!emailExists && usernameExists && <div>Username already exists!</div>}
            {!emailExists && !usernameExists && <div>Unknown error occurred.</div>}
          </div>
        )}



        {passwordMismatch && (
          <div className="error" style={{ color: 'red', marginTop: '10px', marginLeft: '170px' }}>
            Passwords do not match!
          </div>
        )}

        <button type="submit" className="signup-btn">Sign Up</button>
      </form>
    </div>
  );
};

export default SignUp;
