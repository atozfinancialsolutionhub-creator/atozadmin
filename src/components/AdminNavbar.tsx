import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function AdminNavbar() {
  const { isAuthenticated, logout } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  return (
    <nav className="flex items-center justify-between px-6 py-4 border-b bg-card">
      <h1 className="text-xl font-bold">Admin Panel</h1>

      <div className="flex gap-3">
        {isAuthenticated && (
          <>
            <Link to="/admin/dashboard">
              <Button variant="outline">Dashboard</Button>
            </Link>
            <Link to="/admin/leads">
              <Button variant="outline">Leads</Button>
            </Link>
            <Link to="/admin/quotations">
              <Button variant="outline">Quotations</Button>
            </Link>
            <Button variant="destructive" onClick={handleLogout}>
              Logout
            </Button>
          </>
        )}

        {!isAuthenticated && (
          <Link to="/admin/login">
            <Button>Login</Button>
          </Link>
        )}
      </div>
    </nav>
  );
}