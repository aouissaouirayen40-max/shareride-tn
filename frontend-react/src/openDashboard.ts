import type { NavigateFunction } from "react-router-dom";

/**
 * Après login / inscription : ouvre l’app (trajets + réservations) dans un nouvel onglet
 * et affiche aussi le tableau de bord dans l’onglet actuel (au cas où le navigateur bloque la pop-up).
 */
export function openDashboardAfterAuth(navigate: NavigateFunction) {
  const path = "/app";
  navigate(path, { replace: true });
  window.open(`${window.location.origin}${path}`, "_blank", "noopener,noreferrer");
}
