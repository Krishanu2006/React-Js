// src/components/Header.jsx
import React from "react";
import "./Header.css";

const Header = () => {
  return (
    <div className="header">
      <div className="header-left">
        <div className="logo-container">
          <img
            src="https://images.vexels.com/media/users/3/142789/isolated/preview/2bfb04ad814c4995f0c537c68db5cd0b-multicolor-swirls-circle-logo.png"
            alt="Logo"
            className="logo"
          />
          <span className="brand-name">MachFinance</span>
        </div>
      </div>
      <div className="header-center"></div>
      <div className="header-right">
        <div className="header-menu">
          <a class= "nav-main-link" href="/stocks-watchlist">
            <div className="sc-bZSQDF cumYul">Watchlist</div>
          </a>
          <a class= "nav-main-link" href="/stocks-watchlist">
            <div className="sc-bZSQDF cumYul">Watchlist</div>
          </a>
          <a class= "nav-main-link" href="/stocks-watchlist">
            <div className="sc-bZSQDF cumYul">Watchlist</div>
          </a>
          <a class= "nav-main-link" href="/positions">
            <div className="sc-bZSQDF cumYul">Positions</div>
          </a>
          <a class= "nav-main-link" href="/orders">
            <div className="sc-bZSQDF cumYul">Orders</div>
          </a>
        </div>
      </div>
    </div>
  );
};

export default Header;
