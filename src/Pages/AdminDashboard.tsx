import { useEffect, useState } from "react";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import AdminNavbar from "@/components/AdminNavbar";

const API_BASE_URL = import.meta.env.VITE_API_URL;

export default function AdminDashboard() {
  const { token } = useAdminAuth();

  const [quotations, setQuotations] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` };

    const fetchData = async () => {
      const [qRes, lRes] = await Promise.all([
        fetch(`${API_BASE_URL}/quotations`, { headers }),
        fetch(`${API_BASE_URL}/leads/all`, { headers }),
      ]);

      const qData = await qRes.json();
      const lData = await lRes.json();

      setQuotations(qData.data || []);
      setLeads(lData.data || []);
    };

    if (token) fetchData();
  }, [token]);

  return (
    <>
      <AdminNavbar />

      <div className="p-8 bg-muted/40 min-h-screen space-y-10">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border p-6">
            <p className="text-sm text-muted-foreground">Total Quotations</p>
            <h2 className="text-4xl font-bold mt-2">{quotations.length}</h2>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border p-6">
            <p className="text-sm text-muted-foreground">Total Leads</p>
            <h2 className="text-4xl font-bold mt-2">{leads.length}</h2>
          </div>
        </div>

        {/* Quotations Table */}
        <div className="bg-white rounded-2xl shadow-sm border">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold">All Quotations</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground text-xs uppercase tracking-wider">
                <tr>
                  <th className="p-4 text-left">Name</th>
                  <th className="p-4 text-left">Phone</th>
                  <th className="p-4 text-left">Email</th>
                  <th className="p-4 text-left">Service</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {quotations.map((q) => (
                  <tr key={q._id} className="hover:bg-muted/40 transition">
                    <td className="p-4">{q.fullName}</td>
                    <td className="p-4">{q.phone}</td>
                    <td className="p-4">{q.email}</td>
                    <td className="p-4">{q.service}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Leads Table */}
        <div className="bg-white rounded-2xl shadow-sm border">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold">All Leads</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground text-xs uppercase tracking-wider">
                <tr>
                  <th className="p-4 text-left">Name</th>
                  <th className="p-4 text-left">Phone</th>
                  <th className="p-4 text-left">Email</th>
                  <th className="p-4 text-left">Interest</th>

                </tr>
              </thead>

              <tbody className="divide-y">
                {leads.map((l) => (
                  <tr key={l._id} className="hover:bg-muted/40 transition">
                    <td className="p-4">{l.fullName}</td>
                    <td className="p-4">{l.phone}</td>
                    <td className="p-4">{l.email}</td>
                    <td className="p-4">{l.interest}</td>


                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}