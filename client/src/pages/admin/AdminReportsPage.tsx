import { useState, useEffect } from "react";
import api from "../../api/client";
import type { Report, UserWithMeta } from "../../types";
import ReportsTable from "../../components/ReportsTable";

export default function AdminReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [users, setUsers] = useState<UserWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter state
  const [filterAgent, setFilterAgent] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterUrgency, setFilterUrgency] = useState("");

  const fetchReports = () => {
    const params = new URLSearchParams();
    if (filterAgent) params.append("agentCode", filterAgent);
    if (filterCategory) params.append("category", filterCategory);
    if (filterUrgency) params.append("urgency", filterUrgency);

    setLoading(true);
    api
      .get(`/reports?${params.toString()}`)
      .then((res) => setReports(res.data.reports))
      .catch((err) =>
        setError(err.response?.data?.error || "Failed to load reports.")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // Load users for the agent dropdown
    api
      .get("/admin/users")
      .then((res) => setUsers(res.data.users))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchReports();
  }, [filterAgent, filterCategory, filterUrgency]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-white mb-6">All Reports</h1>

      {/* Filters */}
      <div className="bg-gray-800 rounded-lg p-4 mb-6 flex flex-wrap gap-4 items-end">
        <div className="min-w-[160px]">
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Agent
          </label>
          <select
            value={filterAgent}
            onChange={(e) => setFilterAgent(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500 text-sm"
          >
            <option value="">All Agents</option>
            {users.map((u) => (
              <option key={u.id} value={u.agentCode}>
                {u.agentCode} - {u.fullName}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-[140px]">
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Category
          </label>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500 text-sm"
          >
            <option value="">All Categories</option>
            <option value="intelligence">Intelligence</option>
            <option value="logistics">Logistics</option>
            <option value="alert">Alert</option>
          </select>
        </div>

        <div className="min-w-[120px]">
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Urgency
          </label>
          <select
            value={filterUrgency}
            onChange={(e) => setFilterUrgency(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500 text-sm"
          >
            <option value="">All Levels</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <button
          onClick={() => {
            setFilterAgent("");
            setFilterCategory("");
            setFilterUrgency("");
          }}
          className="bg-gray-700 hover:bg-gray-600 text-gray-300 font-medium py-2 px-4 rounded transition text-sm cursor-pointer"
        >
          Clear Filters
        </button>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-gray-400 text-center py-12">
          Loading reports...
        </div>
      ) : (
        <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden">
          <ReportsTable reports={reports} showAgent />
        </div>
      )}
    </div>
  );
}
