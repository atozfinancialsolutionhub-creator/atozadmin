import React, { useEffect, useMemo, useState } from "react";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const API_BASE_URL = import.meta.env.VITE_API_URL;

type AnyItem = {
  _id: string;
  fullName?: string;
  phone?: string;
  email?: string;
  service?: string;
  status?: string;
  createdAt?: string;
};

export default function AdminLayout() {
  const { token, logout } = useAdminAuth();
  const navigate = useNavigate();

  const [quotations, setQuotations] = useState<AnyItem[]>([]);
  const [leads, setLeads] = useState<AnyItem[]>([]);
  const [activeTab, setActiveTab] = useState<"dashboard" | "quotations" | "leads">("dashboard");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` } as HeadersInit;

    const fetchData = async () => {
      try {
        setLoading(true);
        const [qRes, lRes] = await Promise.all([
          fetch(`${API_BASE_URL}/quotations`, { headers }),
          fetch(`${API_BASE_URL}/leads/all`, { headers }),
        ]);

        const qJson = await qRes.json();
        const lJson = await lRes.json();

        // Works with both {data: []} and [] responses
        setQuotations(Array.isArray(qJson) ? qJson : qJson.data || []);
        setLeads(Array.isArray(lJson) ? lJson : lJson.data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchData();
  }, [token]);

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  const filteredQuotations = useMemo(() => {
    return quotations.filter((q) =>
      [q.fullName, q.email, q.phone, q.service]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [search, quotations]);

  const filteredLeads = useMemo(() => {
    return leads.filter((l) =>
      [l.fullName, l.email, l.phone]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [search, leads]);

  const StatCard = ({ title, value }: { title: string; value: number }) => (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle className="text-sm text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );

  const Table = ({ data, showService }: { data: AnyItem[]; showService?: boolean }) => (
    <div className="overflow-auto border rounded-2xl">
      <table className="w-full text-sm">
        <thead className="bg-muted">
          <tr>
            <th className="p-3 text-left">Name</th>
            <th className="p-3 text-left">Phone</th>
            <th className="p-3 text-left">Email</th>
            {showService && <th className="p-3 text-left">Service</th>}
            <th className="p-3 text-left">Status</th>
            <th className="p-3 text-left">Date</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item._id} className="border-t">
              <td className="p-3">{item.fullName}</td>
              <td className="p-3">{item.phone}</td>
              <td className="p-3">{item.email}</td>
              {showService && <td className="p-3">{item.service}</td>}
              <td className="p-3">{item.status || "new"}</td>
              <td className="p-3">
                {item.createdAt ? new Date(item.createdAt).toLocaleString() : "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navbar */}
      <nav className="flex items-center justify-between p-4 border-b bg-card">
        <h1 className="text-xl font-bold">Admin Panel</h1>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setActiveTab("dashboard")}>Dashboard</Button>
          <Button variant="outline" onClick={() => setActiveTab("quotations")}>Quotations</Button>
          <Button variant="outline" onClick={() => setActiveTab("leads")}>Leads</Button>
          {!token ? (
            <Button onClick={() => navigate("/admin/login")}>Login</Button>
          ) : (
            <Button variant="destructive" onClick={handleLogout}>Logout</Button>
          )}
        </div>
      </nav>

      {/* Search */}
      <div className="p-6">
        <Input
          placeholder="Search by name, email, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-6 max-w-md"
        />

        {loading ? (
          <p>Loading...</p>
        ) : (
          <>
            {activeTab === "dashboard" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Quotations" value={quotations.length} />
                <StatCard title="Total Leads" value={leads.length} />
                <StatCard
                  title="New Quotations"
                  value={quotations.filter((q) => q.status === "new").length}
                />
                <StatCard
                  title="New Leads"
                  value={leads.filter((l) => l.status === "new").length}
                />
              </div>
            )}

            {activeTab === "quotations" && (
              <>
                <h2 className="text-lg font-semibold mb-4">All Quotations</h2>
                <Table data={filteredQuotations} showService />
              </>
            )}

            {activeTab === "leads" && (
              <>
                <h2 className="text-lg font-semibold mb-4">All Leads</h2>
                <Table data={filteredLeads} />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
