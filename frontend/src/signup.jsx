import { useState } from "react";
import API from "./api";
import "./auth.css";

export default function Signup({ setUser }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Member");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const signup = async () => {
    if (!name || !email || !password) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    setError("");
    
    try {
      const res = await API.post("/auth/signup", {
        name,
        email,
        password,
        role,
      });

      if (res.data.id) {
        // Signup returns user object directly
        setUser(res.data);
      } else {
        setError("Signup failed: No user data returned");
      }
    } catch (err) {
      console.error("Signup error:", err);
      const errorMsg = err.response?.data?.detail || err.message || "Signup failed. Please try again.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-form">
      <h2>Create Account</h2>
      
      {error && <div className="error-message">{error}</div>}

      <div className="form-group">
        <label>Full Name</label>
        <input
          type="text"
          placeholder="John Doe"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={loading}
        />
      </div>

      <div className="form-group">
        <label>Email</label>
        <input
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
        />
      </div>

      <div className="form-group">
        <label>Password</label>
        <input
          type="password"
          placeholder="Create a password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
        />
      </div>

      <div className="form-group">
        <label>Role</label>
        <div className="role-selector">
          <label className={`role-option ${role === 'Admin' ? 'selected' : ''}`}>
            <input
              type="radio"
              value="Admin"
              checked={role === 'Admin'}
              onChange={(e) => setRole(e.target.value)}
              disabled={loading}
            />
            <span>Admin</span>
            <small>Manage projects & tasks</small>
          </label>
          <label className={`role-option ${role === 'Member' ? 'selected' : ''}`}>
            <input
              type="radio"
              value="Member"
              checked={role === 'Member'}
              onChange={(e) => setRole(e.target.value)}
              disabled={loading}
            />
            <span>Member</span>
            <small>Work on assigned tasks</small>
          </label>
        </div>
      </div>

      <button onClick={signup} className="submit-btn" disabled={loading}>
        {loading ? "Creating Account..." : "Sign Up"}
      </button>
    </div>
  );
}
