import { useState } from "react";
import type { FormEvent } from "react";
import api from "../../api/client";

export default function CsvUploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!file) {
      setError("Please select a CSV file.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post("/reports/csv", formData);

      setSuccess(
        `Successfully imported ${res.data.importedCount} report(s).`
      );
      setFile(null);
      // Reset the file input
      const fileInput = document.getElementById(
        "csvFileInput"
      ) as HTMLInputElement;
      if (fileInput) fileInput.value = "";
    } catch (err: any) {
      console.error("CSV upload failed:", err);
      setError(err.response?.data?.error || "Failed to upload CSV.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-white mb-6">
        Import Reports from CSV
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-gray-800 rounded-lg p-6 shadow-lg"
      >
        {error && (
          <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-900/50 border border-green-700 text-green-300 px-4 py-3 rounded mb-4 text-sm">
            {success}
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            CSV File
          </label>
          <input
            id="csvFileInput"
            type="file"
            // accept=".csv"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-gray-400 text-sm file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-medium file:bg-gray-700 file:text-gray-300 hover:file:bg-gray-600 file:cursor-pointer"
          />
        </div>

        <div className="mb-6 bg-gray-700/50 rounded p-4">
          <h3 className="text-sm font-medium text-gray-300 mb-2">
            Expected CSV Format:
          </h3>
          <code className="text-xs text-emerald-400 block whitespace-pre">
{`category,urgency,message
alert,high,Enemy movement near facility
logistics,medium,Need supply update`}
          </code>
        </div>

        <button
          type="submit"
          disabled={submitting || !file}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2 px-6 rounded transition cursor-pointer"
        >
          {submitting ? "Uploading..." : "Upload CSV"}
        </button>
      </form>
    </div>
  );
}
