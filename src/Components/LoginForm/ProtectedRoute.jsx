// src/Components/LoginForm/ProtectedRoute.jsx
import React, { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = () => {
  const [isAuth, setIsAuth] = useState(null);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch(`${process.env.REACT_APP_BACKEND_URL}/check-session`, {
          method: "GET",
          credentials: "include",
        });
        const data = await res.json();
        console.log("SESSION CHECK:", data);
        setIsAuth(data.loggedIn);
      } catch (err) {
        console.error("Session check failed:", err);
        setIsAuth(false);
      }
    };

    checkSession();
  }, []);

  if (isAuth === null) return <div>Loading...</div>;
  return isAuth ? <Outlet /> : <Navigate to="/" replace />;
};

export default ProtectedRoute;
