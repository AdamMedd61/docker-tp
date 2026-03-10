import React, { useState, useEffect } from "react";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      setMessage("Enter email and password");
      return;
    }

    try {
      const res = await fetch("http://localhost:5001/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, mot_de_passe: password }),
      });

      const data = await res.json();
      if (res.ok && data.token) {
        onLogin(data.token);
      } else {
        setMessage(data.message || data || "Login failed");
      }
    } catch (err) {
      setMessage("Network Error");
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h2>Login</h2>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ display: "block", marginBottom: "1rem" }}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ display: "block", marginBottom: "1rem" }}
      />
      <button onClick={handleLogin}>Login</button>
      <p style={{ color: "red" }}>{message}</p>
    </div>
  );
}

function Dashboard({ token, onLogout }) {
  const [students, setStudents] = useState([]);
  const [error, setError] = useState("");

  const loadStudents = async () => {
    try {
      const res = await fetch("http://localhost:5001/students", {
        headers: { Authorization: "Bearer " + token },
      });

      if (res.status === 401 || res.status === 403) {
        onLogout();
        return;
      }

      const data = await res.json();
      setStudents(data);
    } catch (err) {
      setError("Error loading students");
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h1>Dashboard</h1>
      <button onClick={loadStudents} style={{ marginRight: "1rem" }}>
        Load Students
      </button>
      <button onClick={onLogout}>Logout</button>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <ul style={{ marginTop: "2rem" }}>
        {students.map((student, i) => (
          <li key={i}>
            {student.nom} | {student.email} | {student.filiere}
          </li>
        ))}
      </ul>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token"));

  const handleLogin = (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  if (!token) {
    return <Login onLogin={handleLogin} />;
  }

  return <Dashboard token={token} onLogout={handleLogout} />;
}

export default App;
