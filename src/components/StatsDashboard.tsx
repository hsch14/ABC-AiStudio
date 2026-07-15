import React from "react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  AreaChart, 
  Area, 
  PieChart, 
  Pie, 
  Cell 
} from "recharts";
import { BookOpen, DollarSign, Building, TrendingUp, HelpCircle } from "lucide-react";
import { DashboardStats } from "../types";

interface StatsDashboardProps {
  stats: DashboardStats | null;
  loading: boolean;
  onSelectPublisher: (pub: string) => void;
}

const COLORS = ["#4f46e5", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#14b8a6", "#f43f5e", "#06b6d4", "#6366f1"];

export default function StatsDashboard({ stats, loading, onSelectPublisher }: StatsDashboardProps) {
  if (loading) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center h-[500px]">
        <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 text-sm animate-pulse">대시보드 데이터를 분석하고 있습니다...</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center h-[500px]">
        <HelpCircle className="w-12 h-12 text-slate-400 mb-2" />
        <p className="text-slate-500 text-sm">통계 데이터를 불러올 수 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Count */}
        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">총 도서 수</span>
            <h3 className="text-3xl font-bold text-slate-800 tracking-tight mt-1">
              {stats.totalCount.toLocaleString()} <span className="text-sm font-normal text-slate-500">권</span>
            </h3>
          </div>
          <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center border border-green-100">
            <BookOpen className="w-6 h-6 text-green-600" />
          </div>
        </div>

        {/* Average Price */}
        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">평균 도서 가격</span>
            <h3 className="text-3xl font-bold text-slate-800 tracking-tight mt-1">
              {stats.averagePrice.toLocaleString()} <span className="text-sm font-normal text-slate-500">원</span>
            </h3>
          </div>
          <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center border border-indigo-100">
            <DollarSign className="w-6 h-6 text-indigo-600" />
          </div>
        </div>

        {/* Top Publisher */}
        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">최다 출판사</span>
            <h3 className="text-lg font-bold text-slate-800 truncate tracking-tight mt-2 max-w-[160px]">
              {stats.topPublishers[0]?.name || "없음"}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">총 {stats.topPublishers[0]?.value || 0}권 보유</p>
          </div>
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center border border-amber-100">
            <Building className="w-6 h-6 text-amber-600" />
          </div>
        </div>

        {/* Top Author */}
        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">최다 수록 저자</span>
            <h3 className="text-lg font-bold text-slate-800 truncate tracking-tight mt-2 max-w-[160px]">
              {stats.topAuthors[0]?.name || "없음"}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">총 {stats.topAuthors[0]?.value || 0}권 보유</p>
          </div>
          <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center border border-purple-100">
            <TrendingUp className="w-6 h-6 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Chart 1: Publishers Share */}
        <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-slate-800 text-sm font-bold tracking-tight">상위 출판사별 점유율 (권수)</h4>
            <span className="text-xs text-slate-400 font-medium">클릭 시 필터 적용</span>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.topPublishers}
                layout="vertical"
                margin={{ top: 10, right: 20, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  stroke="#64748b" 
                  fontSize={11} 
                  tickLine={false}
                  width={90}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", borderRadius: "12px", color: "#1e293b" }}
                  labelStyle={{ color: "#1e293b", fontWeight: "bold" }}
                  itemStyle={{ color: "#4f46e5" }}
                  formatter={(value: any) => [`${value}권`, "보유량"]}
                />
                <Bar 
                  dataKey="value" 
                  radius={[0, 4, 4, 0]}
                  onClick={(data) => onSelectPublisher(data.name)}
                  cursor="pointer"
                >
                  {stats.topPublishers.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Price Distribution */}
        <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm">
          <h4 className="text-slate-800 text-sm font-bold tracking-tight mb-4">도서 가격대별 분포</h4>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.priceRanges}
                margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", borderRadius: "12px", color: "#1e293b" }}
                  labelStyle={{ color: "#1e293b", fontWeight: "bold" }}
                  itemStyle={{ color: "#3b82f6" }}
                  formatter={(value: any) => [`${value}권`, "도서 수"]}
                />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                  {stats.priceRanges.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 1 ? "#4f46e5" : "#3b82f6"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Timeline (Full width across grid in medium size) */}
        <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm xl:col-span-2">
          <h4 className="text-slate-800 text-sm font-bold tracking-tight mb-4">연도별 신규 출판 트렌드</h4>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={stats.timeline}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorTimeline" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#ffffff", borderColor: "#e2e8f0", borderRadius: "12px", color: "#1e293b" }}
                  labelStyle={{ color: "#1e293b", fontWeight: "bold" }}
                  itemStyle={{ color: "#4f46e5" }}
                  formatter={(value: any) => [`${value}권`, "출판량"]}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#4f46e5" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorTimeline)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
