import React,{useState} from 'react'
import './SignUp.css'
import { useNavigate} from 'react-router-dom';

const SignUp = () => {
  const navigate=useNavigate()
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
    navigate('/Dropdown');
    e.preventDefault();

    const query = new URLSearchParams(formData).toString();

    const response = await fetch(`http://localhost:8000/register?${query}`, {
      method: 'POST',
    });

    const data = await response.text();
    alert(data);
  };

  
  return (
    <div className='container'>
      <form onSubmit={handleSubmit}>
        <h1>Sign Up</h1>
        <div className="input-box">
          <input type="text" placeholder='First Name' required onChange={handleChange}/>
          <input type="text" placeholder='Last Name' required />
        </div>
        <div className="inputBox">
          <input type="text" placeholder='email address' required onChange={handleChange}/>
        </div>
        <div className="inputbox">
          <input type="password" placeholder='password' required onChange={handleChange}/>
          <input type="password" placeholder='Confirm Password' required />
        </div>
        <div className="acceptpolicy">
          <label><input type="checkbox" />I accept the Terms of Use & Privacy Policy</label>
        </div>
        <button type="submit" className='signup-btn'>Sign Up</button>

      </form>

    </div>
  )
}

export default SignUp
