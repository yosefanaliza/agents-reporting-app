import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AdminDashboard() {
  const { user } = useAuth();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-white mb-2">
        Admin Dashboard
      </h1>
      <p className="text-gray-400 mb-8">
        Welcome, {user?.fullName}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/admin/users"
          className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-emerald-500 transition group"
        >
          <div className="text-emerald-400 text-2xl mb-3">Users</div>
          <h2 className="text-lg font-semibold text-white group-hover:text-emerald-400 transition">
            Manage Users
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Create new agents and admins, view all users
          </p>
        </Link>

        <Link
          to="/admin/reports"
          className="bg-gray-800 border border-gray-700 rounded-lg p-6 hover:border-purple-500 transition group"
        >
          <div className="text-purple-400 text-2xl mb-3">Reports</div>
          <h2 className="text-lg font-semibold text-white group-hover:text-purple-400 transition">
            All Reports
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Search and filter all agent reports
          </p>
        </Link>
      </div>
    </div>
  );
}
