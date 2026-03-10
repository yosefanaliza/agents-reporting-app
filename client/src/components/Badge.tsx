interface BadgeProps {
  type: "urgency" | "category" | "source";
  value: string;
}

const urgencyColors: Record<string, string> = {
  high: "bg-red-600 text-white",
  medium: "bg-yellow-500 text-black",
  low: "bg-green-600 text-white",
};

const categoryColors: Record<string, string> = {
  intelligence: "bg-purple-600 text-white",
  logistics: "bg-blue-600 text-white",
  alert: "bg-orange-600 text-white",
};

const sourceColors: Record<string, string> = {
  form: "bg-gray-600 text-white",
  csv: "bg-teal-600 text-white",
};

export default function Badge({ type, value }: BadgeProps) {
  let colorClass = "bg-gray-500 text-white";

  if (type === "urgency") colorClass = urgencyColors[value] || colorClass;
  else if (type === "category") colorClass = categoryColors[value] || colorClass;
  else if (type === "source") colorClass = sourceColors[value] || colorClass;

  return (
    <span
      className={`inline-block px-2 py-0.5 rounded text-xs font-semibold uppercase ${colorClass}`}
    >
      {value}
    </span>
  );
}
