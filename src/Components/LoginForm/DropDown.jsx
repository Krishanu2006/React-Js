// DropDown.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./DropDown.css";

const DropDown = () => {
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();

    // Check session
    const checkSession = async () => {
        try {
            const res = await fetch(`${process.env.REACT_APP_BACKEND_URL}/check-session`, {
                method: "GET",
                credentials: "include", // important for cookies
            });
            const data = await res.json();
            return data.loggedIn;
        } catch {
            return false;
        }
    };

    // Logout
    const handleLogout = async () => {
        await fetch(`${process.env.REACT_APP_BACKEND_URL}/logout`, {
            method: "POST",
            credentials: "include",
        });
        navigate("/");
        window.location.reload();
    };

    // Navigate home based on login
    const handleHomeClick = async (e) => {
        e.preventDefault();
        const loggedIn = await checkSession();
        navigate(loggedIn ? "/home" : "/");
    };

    // Navigate to widgets if logged in
    const handleWidgetClick = async (e) => {
        e.preventDefault();
        const loggedIn = await checkSession();
        navigate(loggedIn ? "/widgets" : "/");
    };

    const handleCallputClick = async(e) =>{
        e.preventDefault()
        const loggedIn = await checkSession();
        navigate(loggedIn?"/callput":"/")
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
                <a href="#" onClick={handleHomeClick}>
                    Home
                </a>
                <Link to="/about">About</Link>
                <a href="#" onClick={handleWidgetClick}>
                    Widgets
                </a>
                <a href="#" onClick={handleCallputClick}>Call Put</a>
                

                <div
                    className="dropdown"
                    onMouseEnter={() => setIsOpen(true)}
                    onMouseLeave={() => setIsOpen(false)}
                >
                    <span className="dropbtn">Profile</span>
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
