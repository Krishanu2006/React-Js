// src/Components/LoginForm/Layout.jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import DropDown from './DropDown';

const Layout = () => {
  return (
    <>
      <DropDown />
      <div style={{ padding: "20px" }}>
        <Outlet />
      </div>
    </>
  );
};

export default Layout;
