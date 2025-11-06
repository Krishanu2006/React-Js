import React from "react";
import Header from "../LoginForm/Header";
import { Outlet } from "react-router-dom";
import Footer from "../LoginForm/Footer";

const PublicLayout = () => {
  return (
    <>
      <Header />
      <Outlet />
      <Footer/>
    </>
  );
};

export default PublicLayout;
