interface StatsCardProps {
  title: string;
  value: string | number;
  icon: string;
  trend?: string;
  highlight?: boolean;
}

export default function StatsCard({ title, value, icon, trend, highlight }: StatsCardProps) {
  return (
    <div className={`h-24 rounded-xl p-4 card-shadow shadow-lg flex flex-col justify-between ${highlight ? "bg-gradient-to-br from-blue-600 to-blue-700 text-white" : "bg-white"}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-sm font-medium ${highlight ? "text-blue-100" : "text-slate-500"}`}>{title}</p>
          <p className={`text-3xl font-bold mt-1 mb-1 ${highlight ? "text-white" : "text-slate-900"}`}>{value}</p>
          {trend && <p className={`text-xs mt-1 ${highlight ? "text-blue-100" : "text-green-600"}`}>{trend}</p>}
        </div>
        <span className="text-3xl">{icon}</span>
      </div>
    </div>
  );
}
