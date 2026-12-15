import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = [
  "#16a34a",
  "#eab308",
  "#3b82f6",
  "#f97316",
  "#8b5cf6",
  "#64748b",
];

function WasteCategoryChart({ reports }) {
  const categoryCounts = reports.reduce((acc, report) => {
    const category = report.wasteType || "Unknown";
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {});

  const chartData = Object.entries(categoryCounts).map(([name, value]) => ({
    name,
    value,
  }));

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6">
      <h3 className="text-lg font-bold text-slate-800">
        Waste Category Distribution
      </h3>

      <p className="text-sm text-slate-500 mt-1">
        Breakdown of reported waste categories
      </p>

      {chartData.length === 0 ? (
        <p className="text-center text-slate-400 py-16">
          No waste reports available yet.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={95}
              label
            >
              {chartData.map((entry, index) => (
                <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>

            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default WasteCategoryChart;
