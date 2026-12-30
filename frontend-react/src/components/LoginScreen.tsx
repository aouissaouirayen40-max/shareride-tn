import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { openDashboardAfterAuth } from "../openDashboard";
import { useSession } from "../session";

export function LoginScreen() {
  const { setSession } = useSession();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api<{
        data?: { user?: { id?: unknown; email?: string; name?: string }; token?: string };
      }>("/api/users/login", {
        method: "POST",
        auth: false,
        body: { email, password },
      });
      const u = data.data?.user;
      if (u?.id != null) {
        setSession({
          userId: String(u.id),
          email: String(u.email ?? ""),
          name: u.name,
        });
        if (data.data?.token) localStorage.setItem("shareride_token", data.data.token);
        openDashboardAfterAuth(navigate);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connexion impossible");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <span className="auth-logo">ShareRide TN</span>
          <p className="auth-tagline">Covoiturage en Tunisie</p>
        </div>

        <h1 className="auth-title">Connexion</h1>
        <p className="auth-sub">Entre ton email et ton mot de passe pour accéder à ton compte.</p>

        {error ? <div className="msg error">{error}</div> : null}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="toi@exemple.com"
            />
          </div>
          <div className="field">
            <label htmlFor="login-password">Mot de passe</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={1}
            />
          </div>
          <button type="submit" className="btn-primary auth-submit" disabled={loading}>
            {loading ? "Connexion…" : "Se connecter"}
          </button>
        </form>

        <div className="auth-footer">
          <span className="auth-muted">Pas encore de compte ?</span>
          <Link to="/register" className="btn-link">
            S&apos;inscrire
          </Link>
        </div>
      </div>
    </div>
  );
}
