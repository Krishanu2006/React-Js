import React, {useState } from 'react';
import './LoginForm.css';
import { Link , useNavigate} from 'react-router-dom';
const LoginForm = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const navigate=useNavigate();
  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const response = await fetch("http://localhost:8000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });

    if (response.ok) {
      navigate("/DropDown");
    } else {
      const err = await response.json();
      alert("Login failed: " + err.detail);
    }
  };


  return (
    <div className='wrapper'>
      <form onSubmit={handleSubmit}>
        <h1>Login</h1>
        <div className="input-box">
            <div className='text'>Email Address</div>
            <input type="text" placeholder='username' required onChange={handleChange} />
        </div>
        <div className="input-box">
            <div className='text'>Password</div>
            <input type="password" placeholder='password' required onChange={handleChange} />
        </div>
        <div className="remember-forgot">
            <label><input type='checkbox'/>Remember me</label>
            <Link to="/forgot-password">Forgot Password</Link>
        </div>
        <button type="submit">Login</button>
        <div className="register-link">
            <p>Don't have an account?</p>
            <Link to="/signup">Sign up</Link>
        </div>
      </form>
    </div>
  )
}

export default LoginForm
