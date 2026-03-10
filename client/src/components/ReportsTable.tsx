import type { Report } from "../types";
import Badge from "./Badge";

interface Props {
  reports: Report[];
  showAgent?: boolean;
}

export default function ReportsTable({ reports, showAgent = false }: Props) {
  if (reports.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No reports found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="text-xs uppercase bg-gray-800 text-gray-400">
          <tr>
            <th className="px-4 py-3">ID</th>
            {showAgent && <th className="px-4 py-3">Agent</th>}
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Urgency</th>
            <th className="px-4 py-3">Message</th>
            <th className="px-4 py-3">Source</th>
            <th className="px-4 py-3">Date</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr
              key={report.id}
              className="border-b border-gray-700 hover:bg-gray-800/50"
            >
              <td className="px-4 py-3 text-gray-400">#{report.id}</td>
              {showAgent && (
                <td className="px-4 py-3">
                  <div className="font-medium">{report.agentCode}</div>
                  <div className="text-xs text-gray-500">{report.fullName}</div>
                </td>
              )}
              <td className="px-4 py-3">
                <Badge type="category" value={report.category} />
              </td>
              <td className="px-4 py-3">
                <Badge type="urgency" value={report.urgency} />
              </td>
              <td className="px-4 py-3 max-w-xs truncate">{report.message}</td>
              <td className="px-4 py-3">
                <Badge type="source" value={report.sourceType} />
              </td>
              <td className="px-4 py-3 text-gray-400 whitespace-nowrap">
                {new Date(report.createdAt).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
