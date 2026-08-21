import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login, signUp } from "../services/user-service/UserService";
import { useAuth } from "../context/AuthContext";

function SignUp() {
    const navigate = useNavigate();
    const { login: setAuthUser } = useAuth();
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        profile: "",
        role: "PROJECT_OWNER",
    });
    const [error, setError] = useState("");

    const handleChange = (event) => {
        setFormData({ ...formData, [event.target.name]: event.target.value });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!formData.name.trim() || !formData.email.trim() || !formData.password) {
            setError("Name, email, and password are required.");
            return;
        }

        try {
            await signUp(formData);
            const user = await login({ email: formData.email, password: formData.password });
            if (user) {
                setAuthUser(user);
                navigate(user.role === "PROJECT_OWNER" ? "/" : "/assignee");
            }
        } catch {
            setError("Unable to create account. Please try again.");
        }
    };

    return (
        <div className="auth-page d-flex align-items-center justify-content-center min-vh-100">
            <form className="auth-card card card-body gap-3" onSubmit={handleSubmit}>
                <h1 className="page-title display-6 fw-semibold">Sign Up</h1>

                <label className="form-label">
                    Name
                    <input
                        name="name"
                        className="form-control"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter your name"
                    />
                </label>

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

                <label className="form-label">
                    Profile
                    <input
                        name="profile"
                        className="form-control"
                        value={formData.profile}
                        onChange={handleChange}
                        placeholder="e.g. job title or bio"
                    />
                </label>

                <label className="form-label">
                    Role
                    <select
                        name="role"
                        className="form-select"
                        value={formData.role}
                        onChange={handleChange}
                    >
                        <option value="PROJECT_OWNER">Project Owner</option>
                        <option value="ASSIGNEE">Assignee</option>
                    </select>
                </label>

                {error && <p className="form-error alert alert-danger mb-0">{error}</p>}

                <button className="btn btn-success" type="submit">
                    Sign Up
                </button>

                <p className="mb-0">
                    Already have an account? <Link to="/login">Login</Link>
                </p>
            </form>
        </div>
    );
}

export default SignUp;
