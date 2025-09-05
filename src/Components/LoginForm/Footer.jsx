// src/components/Footer.jsx
import React from "react";
import "./Footer.css"; // optional external CSS

const Footer = () => {
  return (
    <div
      style={{
        marginTop: "10px",
        borderTop: "1px solid #cdcdcd",
        paddingTop: "20px",
        paddingBottom: "50px",
      }}
    >
      <div
        style={{
          margin: "auto",
          maxWidth: "600px",
          display: "flex",
          gap: "20px", // space between links
          justifyContent: "center",
        }}
      >
        <a className="abc" href="#">About Us</a>
        <a className="abc" href="#">Newsroom</a>
        <a className="abc" href="#">Terms of Use</a>
        <a className="abc" href="#">Privacy Policy</a>
      </div>
    </div>
  );
};

export default Footer;
