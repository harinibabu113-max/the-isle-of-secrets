
import { useState } from "react";

export default function AdminLogin({ onSuccess, onClose }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    // Temporary credentials for local testing
    if (username === "admin" && password === "isle123") {
      onSuccess();
    } else {
      setError("Invalid admin username or password.");
    }
  };

  return (
    <div className="admin-overlay">
      <form className="admin-box" onSubmit={handleLogin}>
        <h2>Admin Access</h2>
        <p>Login to review all game levels.</p>

        <input
          type="text"
          placeholder="Admin Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Admin Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p className="admin-error">{error}</p>}

        <button type="submit">Login</button>
        <button type="button" onClick={onClose}>
          Cancel
        </button>
      </form>
    </div>
  );
}
