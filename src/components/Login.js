import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/user-service/UserService";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login: setAuthUser } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!formData.email.trim() || !formData.password) {
      setError("Email and password are required.");
      return;
    }

    try {
      const user = await login(formData);
      if (user) {
        setAuthUser(user);
        if (user.role === "PROJECT_OWNER") {
          navigate("/");
        } else {
            navigate("/assignee");
        }
      }
    } catch {
      setError("Invalid email or password.");
    }
  };

  return (
    <div className="auth-page d-flex align-items-center justify-content-center min-vh-100">
      <form className="auth-card card card-body gap-3" onSubmit={handleSubmit}>
        <h1 className="page-title display-6 fw-semibold">Login</h1>

        <label className="form-label">
          Email
          <input
            type="email"
            name="email"
            className="form-control"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
          />
        </label>

        <label className="form-label">
          Password
          <input
            type="password"
            name="password"
            className="form-control"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
          />
        </label>

        {error && <p className="form-error alert alert-danger mb-0">{error}</p>}

        <button className="btn btn-success" type="submit">
          Login
        </button>

        <p className="mb-0">
          Don't have an account? <Link to="/signup">Sign up</Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
