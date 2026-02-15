import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "../styles/auth.css";

export const Signup = () => {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSignup = async () => {
        try {
            const response = await axios.post(
                "http://localhost:5000/api/signup",
                formData
            );

            setError("");
            localStorage.setItem("token", response.data.token);
            localStorage.setItem("userName", response.data.name);
            localStorage.setItem("userEmail", response.data.email);

            navigate("/");


        } catch (error) {
            setError(error.response?.data?.message || "Signup failed");
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">

                <h2 className="auth-title">Create Account</h2>

                <input
                    type="text"
                    name="name"
                    placeholder="Name"
                    className="auth-input"
                    value={formData.name}
                    onChange={handleChange}
                />

                <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    className="auth-input"
                    value={formData.email}
                    onChange={handleChange}
                />

                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    className="auth-input"
                    value={formData.password}
                    onChange={handleChange}
                />

                {error && <p className="error-message">{error}</p>}

                <button className="auth-button" onClick={handleSignup}>
                    Sign Up
                </button>


                <p className="auth-link">
                    Already have an account? <Link to="/login">Login</Link>
                </p>

            </div>
        </div>
    );
};
