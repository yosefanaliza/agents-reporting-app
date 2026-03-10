import { useState, useEffect, FormEvent } from "react";
import api from "../../api/client";
import type { UserWithMeta } from "../../types";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Form state
  const [agentCode, setAgentCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"agent" | "admin">("agent");
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = () => {
    api
      .get("/admin/users")
      .then((res) => setUsers(res.data.users))
      .catch((err) =>
        setError(err.response?.data?.error || "Failed to load users.")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (!agentCode.trim() || !fullName.trim()) {
      setFormError("Agent code and full name are required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post("/admin/users", {
        agentCode: agentCode.trim(),
        fullName: fullName.trim(),
        role,
      });
      setFormSuccess(
        `User created. ${res.data.user.initialPasswordHint}`
      );
      setAgentCode("");
      setFullName("");
      setRole("agent");
      fetchUsers();
    } catch (err: any) {
      setFormError(err.response?.data?.error || "Failed to create user.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-white mb-6">Manage Users</h1>

      {/* Create User Form */}
      <div className="bg-gray-800 rounded-lg p-6 shadow-lg mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">
          Create New User
        </h2>

        {formError && (
          <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded mb-4 text-sm">
            {formError}
          </div>
        )}

        {formSuccess && (
          <div className="bg-green-900/50 border border-green-700 text-green-300 px-4 py-3 rounded mb-4 text-sm">
            {formSuccess}
          </div>
        )}

        <form onSubmit={handleCreate} className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[180px]">
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Agent Code
            </label>
            <input
              type="text"
              value={agentCode}
              onChange={(e) => setAgentCode(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              placeholder="e.g. AGENT008"
            />
          </div>

          <div className="flex-1 min-w-[180px]">
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              placeholder="e.g. John Smith"
            />
          </div>

          <div className="min-w-[140px]">
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "agent" | "admin")}
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="agent">Agent</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-medium py-2 px-6 rounded transition cursor-pointer"
          >
            {submitting ? "Creating..." : "Create User"}
          </button>
        </form>
      </div>

      {/* Users List */}
      {error && (
        <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-gray-400 text-center py-12">Loading users...</div>
      ) : (
        <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase bg-gray-800 text-gray-400">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Agent Code</th>
                <th className="px-4 py-3">Full Name</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Created</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr
                  key={u.id}
                  className="border-b border-gray-700 hover:bg-gray-800/50"
                >
                  <td className="px-4 py-3 text-gray-400">#{u.id}</td>
                  <td className="px-4 py-3 font-medium text-emerald-400">
                    {u.agentCode}
                  </td>
                  <td className="px-4 py-3">{u.fullName}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-xs font-semibold uppercase ${
                        u.role === "admin"
                          ? "bg-red-700 text-white"
                          : "bg-blue-700 text-white"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400">
                    {new Date(u.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              No users found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
