import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function NotFoundRedirect() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={user.role === "ASSIGNEE" ? "/assignee" : "/"} replace />;
}

export default NotFoundRedirect;
