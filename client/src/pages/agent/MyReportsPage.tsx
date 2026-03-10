import { useState, useEffect } from "react";
import api from "../../api/client";
import type { Report } from "../../types";
import ReportsTable from "../../components/ReportsTable";

export default function MyReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/reports")
      .then((res) => setReports(res.data.reports))
      .catch((err) =>
        setError(err.response?.data?.error || "Failed to load reports.")
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    reports && console.log(reports)
  }, [reports]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-white mb-6">My Reports</h1>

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
          <ReportsTable reports={reports} />
        </div>
      )}
    </div>
  );
}
