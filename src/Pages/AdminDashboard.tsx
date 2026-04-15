import { useEffect, useState } from "react";
import { useAdminAuth } from "../contexts/AdminAuthContext";
import { FileText, Users, Clock, CheckCircle } from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const AdminDashboard = () => {
  const { token } = useAdminAuth();
  const [stats, setStats] = useState({ quotations: 0, leads: 0, newQuotations: 0, newLeads: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [qRes, lRes] = await Promise.all([
          fetch(`${API_BASE_URL}/quotations`, { headers }),
          fetch(`${API_BASE_URL}/leads`, { headers }),
        ]);
        const qData = await qRes.json();
        const lData = await lRes.json();

        setStats({
          quotations: qData.count || 0,
          leads: lData.count || 0,
          newQuotations: (qData.data || []).filter((q: any) => q.status === "new").length,
          newLeads: (lData.data || []).filter((l: any) => l.status === "new").length,
        });
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [token]);

  const cards = [
    { label: "Total Quotations", value: stats.quotations, icon: FileText, color: "bg-primary" },
    { label: "Total Leads", value: stats.leads, icon: Users, color: "bg-accent" },
    { label: "New Quotations", value: stats.newQuotations, icon: Clock, color: "bg-secondary text-secondary-foreground" },
    { label: "New Leads", value: stats.newLeads, icon: CheckCircle, color: "bg-destructive" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground font-['Montserrat'] mb-6">Dashboard</h1>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-card rounded-xl border border-border animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((card) => (
            <div key={card.label} className="bg-card rounded-xl border border-border p-5 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${card.color}`}>
                <card.icon className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{card.value}</p>
                <p className="text-xs text-muted-foreground">{card.label}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
