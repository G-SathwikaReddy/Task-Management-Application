import { useState } from "react";
import API from "./api";
import "./auth.css";

export default function Login({ setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const login = async () => {
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    setError("");
    
    try {
      const res = await API.post("/auth/login", {
        email,
        password,
      });

      if (res.data.user && res.data.user.id) {
        setUser(res.data.user);
      } else {
        setError("Login failed: No user data returned");
      }
    } catch (err) {
      console.error("Login error:", err);
      const errorMsg = err.response?.data?.detail || err.message || "Login failed. Please try again.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-form">
      <h2>Login</h2>
      
      {error && <div className="error-message">{error}</div>}

      <div className="form-group">
        <label>Email</label>
        <input
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && login()}
          disabled={loading}
        />
      </div>

      <div className="form-group">
        <label>Password</label>
        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && login()}
          disabled={loading}
        />
      </div>

      <button onClick={login} className="submit-btn" disabled={loading}>
        {loading ? "Logging in..." : "Login"}
      </button>
    </div>
  );
}