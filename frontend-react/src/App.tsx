import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Dashboard } from "./components/Dashboard";
import { LoginScreen } from "./components/LoginScreen";
import { RegisterScreen } from "./components/RegisterScreen";
import { useSession } from "./session";

function ProtectedDashboard() {
  const { session } = useSession();
  if (!session) return <Navigate to="/" replace />;
  return <Dashboard />;
}

function LoginRoute() {
  const { session } = useSession();
  if (session) return <Navigate to="/app" replace />;
  return <LoginScreen />;
}

function RegisterRoute() {
  const { session } = useSession();
  if (session) return <Navigate to="/app" replace />;
  return <RegisterScreen />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginRoute />} />
        <Route path="/register" element={<RegisterRoute />} />
        <Route path="/app" element={<ProtectedDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
