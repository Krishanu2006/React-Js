import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './DropDown.css';

const DropDown = () => {
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();
    const handleLogout = () => {
        localStorage.removeItem("token"); // or your auth key
        window.location.href = "/";       // redirect to login
    };

    const isLoggedIn = localStorage.getItem("isLoggedIn");
    const handleHomeClick = (e) => {
        e.preventDefault()
        if (isLoggedIn) {
            navigate("/home")
        } else {
            navigate("/")
        }
    }

    return (
        <div className="dashboard">
            <div className="dashboard-left">
                <img
                    src="https://images.vexels.com/media/users/3/142789/isolated/preview/2bfb04ad814c4995f0c537c68db5cd0b-multicolor-swirls-circle-logo.png"
                    alt="Logo"
                    className="logo"
                />
                <span className="brand-name">MachFinance</span>
            </div>

            <div className="dropdown-container">
                <Link to="/" onClick={handleHomeClick}>Home</Link>
                <Link to="/about">About</Link>
                <Link to="/widgets">Widgets</Link>

                {/* Dropdown */}
                <div
                    className="dropdown"
                    onMouseEnter={() => setIsOpen(true)}
                    onMouseLeave={() => setIsOpen(false)}
                >
                    <span className="dropbtn">Profile ▾</span>
                    {isOpen && (
                        <div className="dropcontent">
                            <Link to="/settings">Settings</Link>
                            <Link to="/account">Account</Link>
                            <button onClick={handleLogout} className="logout-btn">
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DropDown;
