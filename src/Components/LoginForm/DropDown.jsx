
import React, { useState } from 'react';
import {Link} from 'react-router-dom';
import './DropDown.css'
const DropDown = () => {
    const [isOpen,setIsOpen] = useState(false);
    return (
        <div className="dashboard">
            <h2>FrontEnd</h2>
            <div className="dropdown-container">
                <Link to="/">Home</Link>
                <Link to="/about">About</Link>
                <Link to="/widgets">Widgets</Link>
                <div className='dropdown' 
                onMouseEnter={()=>setIsOpen(true)}
                onMouseLeave={()=>setIsOpen(false)}
                >
                    <a href="#" className='dropbtn'>Profile ▾</a>
                    {isOpen && (
                        <div className="dropcontent">
                            <Link to="/settings">Settings</Link>
                            <Link to="/account">Account</Link>
                            <Link to="/logout">Logout</Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DropDown;
