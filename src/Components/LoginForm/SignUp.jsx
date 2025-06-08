import React, { useState } from 'react'
import './SignUp.css'
import { useNavigate } from 'react-router-dom';

const SignUp = () => {
  const navigate = useNavigate()
  const [confirmPassword,setConfirmPassword]=useState('');
  const [passwordMismatch, setPasswordMismatch] = useState(false);
  const [showModal, setshowModal] = useState(false);
  const [formData, setFormData] = useState({
    fname: '',
    lname: '',
    email: '',
    password: '',
    username: '',
  });

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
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
    const data = await response.text();
    if (data.status === 0 && data.message.includes("already exists")) {
      setshowModal(true);  // show modal if duplicate
    } else if (data.status === 1) {
      setshowModal(false);
      navigate('/Dropdown'); // only navigate on success
    }else{
      alert("Unexpected error")
    }
  };


  return (
    <div className='container'>
      <form onSubmit={handleSubmit}>
        <h1>Sign Up</h1>
        <div className="input-box">
          <input type="text" name="fname" placeholder='First Name' required onChange={handleChange} />
          <input type="text" name="lname" placeholder='Last Name' required onChange={handleChange} />
        </div>
        <div className="input-Box">
          <input type="text" name='username' placeholder='Username' required onChange={handleChange} />
        </div>
        <div className="inputBox">
          <input type="text" name='email' placeholder='Email Address' required onChange={handleChange} />
        </div>
        <div className="inputbox">
          <input type="password" name="password" placeholder='password' required onChange={handleChange} />
          <input type="password" placeholder='Confirm Password' required onChange={(e)=>setConfirmPassword(e.target.value)}/>
        </div>
        <div className="acceptpolicy">
          <label><input type="checkbox" />I accept the Terms of Use & Privacy Policy</label>
        </div>
        {showModal && (
          <div className="error-message" style={{ color: 'red', marginTop: '10px' }}>
            Email or username already exists!
          </div>
        )}
        {passwordMismatch && (
          <div className="error" style={{ color: 'red', marginTop: '10px', marginLeft:'170px' }}>
            Passwords do not match!
          </div>
        )}
        <button type="submit" className='signup-btn'>Sign Up</button>

      </form>

    </div>
  )
}

export default SignUp
