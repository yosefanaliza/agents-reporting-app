import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AgentDashboard() {
  const { user } = useAuth();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-white mb-2">
        Welcome, {user?.fullName}
      </h1>
      <p className="text-gray-400 mb-8">
        Agent Code: <span className="text-emerald-400">{user?.agentCode}</span>
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/agent/new-report"
          className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-emerald-500 transition group"
        >
          <div className="text-emerald-400 text-2xl mb-3">+</div>
          <h2 className="text-lg font-semibold text-white group-hover:text-emerald-400 transition">
            New Report
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Submit a new report manually
          </p>
        </Link>

        <Link
          to="/agent/csv-upload"
          className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-blue-500 transition group"
        >
          <div className="text-blue-400 text-2xl mb-3">CSV</div>
          <h2 className="text-lg font-semibold text-white group-hover:text-blue-400 transition">
            CSV Upload
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Import reports from a CSV file
          </p>
        </Link>

        <Link
          to="/agent/my-reports"
          className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-purple-500 transition group"
        >
          <div className="text-purple-400 text-2xl mb-3">#</div>
          <h2 className="text-lg font-semibold text-white group-hover:text-purple-400 transition">
            My Reports
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            View all reports you have submitted
          </p>
        </Link>
      </div>
    </div>
  );
}
