
import { useState } from "react";
import { Sprout, Lock, Mail, User, ArrowRight } from "lucide-react";
import "./Auth.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

function Auth({ onLoginSuccess, darkMode = false }) {
  const [isRegister, setIsRegister] = useState(false);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isRegister && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      if (isRegister) {
        const response = await fetch(`${API_URL}/register/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username,
            email,
            password,
            confirm_password: confirmPassword,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            Object.values(data).flat().join(" ") ||
            "Registration failed."
          );
        }

        setIsRegister(false);
        setPassword("");
        setConfirmPassword("");
        setError("");
        alert("Account created successfully! Please log in.");
      } else {
        const response = await fetch(`${API_URL}/token/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username,
            password,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error("Invalid username or password.");
        }

        localStorage.setItem("accessToken", data.access);
        localStorage.setItem("refreshToken", data.refresh);

        const profileResponse = await fetch(`${API_URL}/profile/`, {
          headers: {
            Authorization: `Bearer ${data.access}`,
          },
        });

        if (!profileResponse.ok) {
          throw new Error("Could not load user profile.");
        }

        const profile = await profileResponse.json();

        onLoginSuccess(profile);
      }
    } catch (err) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`auth-page ${darkMode ? "auth-dark" : "auth-light"}`}>
      <div className="auth-card">

        <div className="auth-brand">
          <div className="auth-logo">
            <Sprout size={28} />
          </div>
          <h1>ACME AgroTrack</h1>
          <p>Smart Agricultural Management</p>
        </div>

        <div className="auth-heading">
          <h2>{isRegister ? "Create an Account" : "Welcome Back"}</h2>
          <p>
            {isRegister
              ? "Register to access your AgroTrack workspace."
              : "Log in to continue to your workspace."}
          </p>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="auth-field">
            <label>Username</label>
            <div className="auth-input">
              <User size={18} />
              <input
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          {isRegister && (
            <div className="auth-field">
              <label>Email Address</label>
              <div className="auth-input">
                <Mail size={18} />
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <div className="auth-field">
            <label>Password</label>
            <div className="auth-input">
              <Lock size={18} />
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {isRegister && (
            <div className="auth-field">
              <label>Confirm Password</label>
              <div className="auth-input">
                <Lock size={18} />
                <input
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          {error && <div className="auth-error">{error}</div>}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create Account"
                : "Log In"}
            {!loading && <ArrowRight size={18} />}
          </button>

        </form>

        <div className="auth-switch">
          {isRegister
            ? "Already have an account?"
            : "Don't have an account?"}

          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
          >
            {isRegister ? "Log In" : "Register"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default Auth;
