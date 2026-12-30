import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { openDashboardAfterAuth } from "../openDashboard";
import { useSession } from "../session";

export function RegisterScreen() {
  const { setSession } = useSession();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api<{
        data?: { user?: { id?: unknown; email?: string; name?: string }; token?: string };
      }>("/api/users/register", {
        method: "POST",
        auth: false,
        body: { name, email, password, phone },
      });
      const u = data.data?.user;
      if (u?.id != null) {
        setSession({
          userId: String(u.id),
          email: String(u.email ?? ""),
          name: u.name as string | undefined,
        });
        if (data.data?.token) localStorage.setItem("shareride_token", data.data.token);
        openDashboardAfterAuth(navigate);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Inscription impossible");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell auth-shell--wide">
      <div className="auth-card auth-card--wide">
        <Link to="/" className="auth-back btn-ghost btn-sm">
          ← Retour à la connexion
        </Link>

        <div className="auth-brand">
          <span className="auth-logo">ShareRide TN</span>
          <p className="auth-tagline">Créer un compte</p>
        </div>

        <h1 className="auth-title">Inscription</h1>
        <p className="auth-sub">Renseigne tes informations pour rejoindre la communauté.</p>

        {error ? <div className="msg error">{error}</div> : null}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="field">
            <label htmlFor="reg-name">Nom complet</label>
            <input
              id="reg-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
            />
          </div>
          <div className="field">
            <label htmlFor="reg-email">Email</label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <div className="field">
            <label htmlFor="reg-password">Mot de passe</label>
            <input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>
          <div className="field">
            <label htmlFor="reg-phone">Téléphone</label>
            <input
              id="reg-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              minLength={8}
              maxLength={20}
              placeholder="ex. 22123456"
              autoComplete="tel"
            />
          </div>
          <button type="submit" className="btn-primary auth-submit" disabled={loading}>
            {loading ? "Création…" : "Créer mon compte"}
          </button>
        </form>

        <div className="auth-footer">
          <span className="auth-muted">Déjà inscrit ?</span>
          <Link to="/" className="btn-link">
            Se connecter
          </Link>
        </div>
      </div>
    </div>
  );
}
