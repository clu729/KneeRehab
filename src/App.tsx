import { useState } from "react";
import { Dashboard } from "@/components/Dashboard";
import { Login } from "@/components/Login";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  return <Dashboard />;
}
