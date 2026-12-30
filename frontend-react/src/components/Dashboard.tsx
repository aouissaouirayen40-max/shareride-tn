import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useSession } from "../session";

type Trip = {
  _id: string;
  departureCity: string;
  arrivalCity: string;
  date: string;
  time: string;
  price: number;
  totalSeats: number;
  availableSeats?: number;
  driver?: string | { _id: string; name?: string };
};

type ApiList<T> = { success: boolean; data?: T; message?: string };

export function Dashboard() {
  const { session, logout } = useSession();
  const navigate = useNavigate();

  const [trips, setTrips] = useState<Trip[]>([]);
  const [tripsLoading, setTripsLoading] = useState(false);
  const [tripMsg, setTripMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const [createUserId, setCreateUserId] = useState("");
  const [dep, setDep] = useState("");
  const [arr, setArr] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:30");
  const [price, setPrice] = useState("15");
  const [totalSeats, setTotalSeats] = useState("3");
  const [desc, setDesc] = useState("");

  const [reserveUserId, setReserveUserId] = useState("");
  const [reserveTripId, setReserveTripId] = useState("");
  const [seatsBooked, setSeatsBooked] = useState("");
  const [resMessage, setResMessage] = useState("");
  const [resMsg, setResMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const [mineUserId, setMineUserId] = useState("");
  const [mineList, setMineList] = useState<unknown[]>([]);

  const [ownerTripId, setOwnerTripId] = useState("");
  const [ownerUserId, setOwnerUserId] = useState("");
  const [ownerRes, setOwnerRes] = useState<
    { _id: string; status: string; seatsBooked: number }[]
  >([]);
  const [ownerMsg, setOwnerMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (session?.userId) {
      setCreateUserId(session.userId);
      setReserveUserId((v) => v || session.userId);
      setMineUserId((v) => v || session.userId);
      setOwnerUserId((v) => v || session.userId);
    }
  }, [session?.userId]);

  const loadTrips = useCallback(async () => {
    setTripsLoading(true);
    setTripMsg(null);
    try {
      const data = await api<ApiList<Trip[]>>("/api/trips", { method: "GET", auth: false });
      const list = data.data || [];
      setTrips(list);
      setReserveTripId((prev) => prev || list[0]?._id || "");
    } catch (e) {
      setTripMsg({ type: "error", text: e instanceof Error ? e.message : "Erreur" });
    } finally {
      setTripsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session?.userId) void loadTrips();
  }, [session?.userId, loadTrips]);

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  async function onCreateTrip(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTripMsg(null);
    try {
      await api("/api/trips", {
        method: "POST",
        auth: false,
        body: {
          userId: createUserId,
          departureCity: dep,
          arrivalCity: arr,
          date,
          time,
          price: Number(price),
          totalSeats: Number(totalSeats),
          ...(desc.trim() ? { description: desc.trim() } : {}),
        },
      });
      setTripMsg({ type: "ok", text: "Trajet créé." });
      await loadTrips();
    } catch (err) {
      setTripMsg({ type: "error", text: err instanceof Error ? err.message : "Erreur" });
    }
  }

  async function onReserve(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setResMsg(null);
    try {
      const body: Record<string, unknown> = {
        userId: reserveUserId,
        tripId: reserveTripId,
      };
      if (seatsBooked) body.seatsBooked = Number(seatsBooked);
      if (resMessage.trim()) body.message = resMessage.trim();
      const data = await api<{ data?: { _id?: string } }>("/api/reservations", {
        method: "POST",
        auth: false,
        body: body as never,
      });
      setResMsg({
        type: "ok",
        text: `Réservation créée${data.data?._id ? ` (${data.data._id})` : ""}.`,
      });
    } catch (err) {
      setResMsg({ type: "error", text: err instanceof Error ? err.message : "Erreur" });
    }
  }

  async function loadMine() {
    if (!mineUserId.trim()) return;
    try {
      const data = await api<ApiList<unknown[]>>(
        `/api/reservations/mine?userId=${encodeURIComponent(mineUserId.trim())}`,
        { method: "GET", auth: false }
      );
      setMineList(data.data || []);
    } catch {
      setMineList([]);
    }
  }

  async function loadOwnerReservations() {
    setOwnerMsg(null);
    if (!ownerTripId.trim() || !ownerUserId.trim()) {
      setOwnerMsg({ type: "error", text: "Trip ID et userId propriétaire requis." });
      return;
    }
    try {
      const data = await api<ApiList<{ _id: string; status: string; seatsBooked: number }[]>>(
        `/api/reservations/trip/${encodeURIComponent(ownerTripId.trim())}?userId=${encodeURIComponent(ownerUserId.trim())}`,
        { method: "GET", auth: false }
      );
      setOwnerRes(data.data || []);
    } catch (e) {
      setOwnerRes([]);
      setOwnerMsg({ type: "error", text: e instanceof Error ? e.message : "Erreur" });
    }
  }

  async function patchReservationStatus(id: string, status: "accepted" | "refused") {
    setOwnerMsg(null);
    try {
      await api(`/api/reservations/${id}/status`, {
        method: "PATCH",
        auth: false,
        body: { userId: ownerUserId.trim(), status },
      });
      setOwnerMsg({ type: "ok", text: `Statut : ${status}` });
      await loadOwnerReservations();
      await loadTrips();
    } catch (e) {
      setOwnerMsg({ type: "error", text: e instanceof Error ? e.message : "Erreur" });
    }
  }

  if (!session) return null;

  return (
    <>
      <header className="app-header">
        <div className="brand">
          <span>ShareRide TN</span>
          <small>Trajets & réservations</small>
        </div>
        <div className="user-pill">
          <span>{session.name?.trim() || session.email}</span>
          <button type="button" className="btn-ghost btn-sm" onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </header>

      <main className="layout">
        <p className="panel" style={{ margin: 0, padding: "0.85rem 1rem", fontSize: "0.9rem", color: "var(--muted)" }}>
          Tu peux consulter les trajets, publier, réserver et gérer les demandes depuis cette page.
        </p>

        <section className="panel">
          <h2>Trajets</h2>
          {tripMsg ? <div className={`msg ${tripMsg.type === "ok" ? "ok" : "error"}`}>{tripMsg.text}</div> : null}
          <div className="row" style={{ marginBottom: "1rem" }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => void loadTrips()}
              disabled={tripsLoading}
            >
              {tripsLoading ? "Chargement…" : "Actualiser la liste"}
            </button>
          </div>
          <div className="trip-list">
            {trips.length === 0 ? (
              <p style={{ color: "var(--muted)" }}>Aucun trajet (ou charge la liste).</p>
            ) : (
              trips.map((t) => (
                <div key={t._id} className="trip-card">
                  <strong>
                    {t.departureCity} → {t.arrivalCity}
                  </strong>
                  <div className="trip-meta">
                    {String(t.date).slice(0, 10)} · {t.time} · {t.price} TND ·{" "}
                    {t.availableSeats ?? "?"}/{t.totalSeats} places
                  </div>
                  <div className="trip-meta">
                    ID: <code>{t._id}</code>
                  </div>
                </div>
              ))
            )}
          </div>

          <h3>Publier un trajet</h3>
          <form onSubmit={onCreateTrip}>
            <div className="field">
              <label htmlFor="cuid">Ton userId (créateur)</label>
              <input
                id="cuid"
                value={createUserId}
                onChange={(e) => setCreateUserId(e.target.value)}
                required
              />
            </div>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="dep">Départ</label>
                <input id="dep" value={dep} onChange={(e) => setDep(e.target.value)} required minLength={2} />
              </div>
              <div className="field">
                <label htmlFor="arr">Arrivée</label>
                <input id="arr" value={arr} onChange={(e) => setArr(e.target.value)} required minLength={2} />
              </div>
            </div>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="d">Date</label>
                <input id="d" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="tm">Heure (HH:MM)</label>
                <input
                  id="tm"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                  pattern="^([01]\d|2[0-3]):([0-5]\d)$"
                />
              </div>
            </div>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="pr">Prix (TND)</label>
                <input
                  id="pr"
                  type="number"
                  min={0}
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="ts">Places</label>
                <input
                  id="ts"
                  type="number"
                  min={1}
                  max={8}
                  value={totalSeats}
                  onChange={(e) => setTotalSeats(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="ds">Description (optionnel)</label>
              <textarea id="ds" rows={2} maxLength={500} value={desc} onChange={(e) => setDesc(e.target.value)} />
            </div>
            <button type="submit" className="btn-primary">
              Créer le trajet
            </button>
          </form>
        </section>

        <section className="panel">
          <h2>Réservations</h2>
          {resMsg ? <div className={`msg ${resMsg.type === "ok" ? "ok" : "error"}`}>{resMsg.text}</div> : null}
          <form onSubmit={onReserve}>
            <div className="field">
              <label htmlFor="ruid">userId du passager (pas le créateur du trajet)</label>
              <input
                id="ruid"
                value={reserveUserId}
                onChange={(e) => setReserveUserId(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="rtid">Trajet</label>
              <select
                id="rtid"
                value={reserveTripId}
                onChange={(e) => setReserveTripId(e.target.value)}
                required
              >
                <option value="">— Choisir —</option>
                {trips.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.departureCity} → {t.arrivalCity}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="sb">Places (optionnel)</label>
              <input
                id="sb"
                type="number"
                min={1}
                value={seatsBooked}
                onChange={(e) => setSeatsBooked(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="rm">Message (optionnel)</label>
              <input
                id="rm"
                maxLength={300}
                value={resMessage}
                onChange={(e) => setResMessage(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary">
              Réserver
            </button>
          </form>

          <h3>Mes réservations</h3>
          <div className="row" style={{ marginBottom: "0.65rem" }}>
            <input
              style={{ maxWidth: "280px" }}
              value={mineUserId}
              onChange={(e) => setMineUserId(e.target.value)}
              placeholder="userId"
            />
            <button type="button" className="btn-secondary" onClick={() => void loadMine()}>
              Charger
            </button>
          </div>
          <ul className="res-list">
            {mineList.map((r: unknown, i) => (
              <li key={i}>
                <pre style={{ margin: 0, fontSize: "0.75rem", whiteSpace: "pre-wrap" }}>
                  {JSON.stringify(r, null, 0)}
                </pre>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel">
          <h2>Propriétaire du trajet</h2>
          {ownerMsg ? (
            <div className={`msg ${ownerMsg.type === "ok" ? "ok" : "error"}`}>{ownerMsg.text}</div>
          ) : null}
          <div className="field">
            <label htmlFor="otid">ID du trajet</label>
            <input id="otid" value={ownerTripId} onChange={(e) => setOwnerTripId(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="ouid">Ton userId (propriétaire)</label>
            <input id="ouid" value={ownerUserId} onChange={(e) => setOwnerUserId(e.target.value)} />
          </div>
          <button type="button" className="btn-secondary" onClick={() => void loadOwnerReservations()}>
            Voir les réservations
          </button>
          <ul className="res-list" style={{ marginTop: "1rem" }}>
            {ownerRes.map((r) => (
              <li key={r._id}>
                <span>
                  <code>{r._id}</code> — {r.status} — {r.seatsBooked} place(s)
                </span>
                {r.status === "pending" ? (
                  <span className="row">
                    <button
                      type="button"
                      className="btn-primary btn-sm"
                      onClick={() => void patchReservationStatus(r._id, "accepted")}
                    >
                      Accepter
                    </button>
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => void patchReservationStatus(r._id, "refused")}
                    >
                      Refuser
                    </button>
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer>
        API : <code>bun run dev</code> · Front : <code>npm run dev</code> dans <code>frontend-react</code>
      </footer>
    </>
  );
}
