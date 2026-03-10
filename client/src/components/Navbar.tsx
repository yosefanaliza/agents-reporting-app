import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-gray-800 border-b border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-6">
            <Link
              to={user.role === "admin" ? "/admin" : "/agent"}
              className="text-emerald-400 font-bold text-lg"
            >
              Agent Reports
            </Link>

            {user.role === "agent" && (
              <>
                <Link
                  to="/agent/new-report"
                  className="text-gray-300 hover:text-white text-sm"
                >
                  New Report
                </Link>
                <Link
                  to="/agent/csv-upload"
                  className="text-gray-300 hover:text-white text-sm"
                >
                  CSV Upload
                </Link>
                <Link
                  to="/agent/my-reports"
                  className="text-gray-300 hover:text-white text-sm"
                >
                  My Reports
                </Link>
              </>
            )}

            {user.role === "admin" && (
              <>
                <Link
                  to="/admin/users"
                  className="text-gray-300 hover:text-white text-sm"
                >
                  Manage Users
                </Link>
                <Link
                  to="/admin/reports"
                  className="text-gray-300 hover:text-white text-sm"
                >
                  All Reports
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400">
              {user.fullName}{" "}
              <span className="text-xs bg-gray-700 px-2 py-0.5 rounded">
                {user.role}
              </span>
            </span>
            <button
              onClick={handleLogout}
              className="text-sm text-red-400 hover:text-red-300 cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
