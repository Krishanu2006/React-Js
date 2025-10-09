import React, { useState, useEffect } from "react";
import "./Account.css";
import DropDown from "./DropDown";

const Account = () => {
  const [user, setUser] = useState({
    username: "JohnDoe",
    email: "john@example.com",
    profileImage: "https://via.placeholder.com/150",
  });

  // Simulate fetching user data (replace with real API later)
  useEffect(() => {
    // Example: fetch user profile
    // fetch(`${process.env.REACT_APP_BACKEND_URL}/me`, { credentials: "include" })
    //   .then(res => res.json())
    //   .then(data => setUser(data));
  }, []);

  return (
    <div className="overall">
      <div className="header">
        <DropDown />
      </div>
      <div className="account-page">
        <h1>My Account</h1>

        <div className="account-card">
          <img
            src={user.profileImage}
            alt="Profile"
            className="account-avatar"
          />
          <div className="account-info">
            <p><strong>Username:</strong> {user.username}</p>
            <p><strong>Email:</strong> {user.email}</p>
          </div>
        </div>

        <div className="account-actions">
          <button>Edit Profile</button>
          <button>Change Password</button>
        </div>
      </div>
    </div>
  );
};

export default Account;
