import React from "react";
import DropDown from "../LoginForm/DropDown";
import { Outlet } from "react-router-dom";

const ProtectedLayout = () => {
  return (
    <>
      <DropDown />
      <Outlet />
    </>
  );
};

export default ProtectedLayout;
