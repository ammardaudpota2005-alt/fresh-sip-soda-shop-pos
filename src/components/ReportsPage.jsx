import React, { useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceDot,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts'
import {
  Calendar,
  ChevronDown,
  ShoppingCart,
  ClipboardList,
  Users,
  TrendingUp,
  ArrowUp,
  ArrowRight,
  PieChart as PieChartIcon,
  Trophy,
  Clock,
  FileText,
  Box,
} from 'lucide-react'
import {
  REPORT_DATE_RANGES,
  REPORT_KPIS_BY_RANGE,
  REPORT_CATEGORIES,
  REPORT_TOP_ITEMS,
  SALES_SUMMARY_SERIES,
  RECENT_REPORTS,
} from '../data/reportsData'
import { formatNumber, formatPKR } from '../utils/formatters'

function SignalBarsIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="13" width="5" height="9" rx="1.8" fill="#1b7f30" />
      <rect x="9.5" y="8" width="5" height="14" rx="1.8" fill="#146b28" />
      <rect x="17" y="3" width="5" height="19" rx="1.8" fill="#0d4d1e" />
    </svg>
  )
}

function Sparkline({ id, points, stroke = '#268337' }) {
  const width = 120
  const height = 40
  const max = Math.max(...points, 1)
  const min = Math.min(...points, 0)
  const range = Math.max(max - min, 1)

  const coords = points.map((val, idx) => {
    const x = (idx / Math.max(points.length - 1, 1)) * width
    const y = height - 4 - ((val - min) / range) * (height - 10)
    return { x, y }
  })

  let linePath = `M ${coords[0].x},${coords[0].y}`
  for (let i = 1; i < coords.length; i++) {
    const prev = coords[i - 1]
    const curr = coords[i]
    const cx = (prev.x + curr.x) / 2
    linePath += ` C ${cx},${prev.y} ${cx},${curr.y} ${curr.x},${curr.y}`
  }
  const areaPath = `${linePath} L ${width},${height} L 0,${height} Z`

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="pointer-events-none h-10 w-[46%] overflow-visible"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`rep-spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#rep-spark-${id})`} />
      <path
        d={linePath}
        fill="none"
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.72"
      />
    </svg>
  )
}

function AreaTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null
  return (
    <div className="rounded-xl border border-[#e6ede8] bg-white px-3.5 py-2 text-center shadow-[0_10px_24px_-8px_rgba(10,66,26,0.2)]">
      <p className="text-[13.5px] font-bold text-[#111827]">{formatPKR(payload[0].value)}</p>
      <p className="text-[11px] font-medium text-[#6b7280]">{label}</p>
    </div>
  )
}

function ReportRowIcon({ type }) {
  if (type === 'inventory') return <ClipboardList className="h-5 w-5 text-[#146b28]" />
  if (type === 'customers') return <Users className="h-5 w-5 text-[#146b28]" />
  if (type === 'profit') return <Box className="h-5 w-5 text-[#146b28]" />
  return <FileText className="h-5 w-5 text-[#146b28]" />
}

export default function ReportsPage({ searchQuery = '', onNotify }) {
  const [rangeId, setRangeId] = useState('7d')
  const [summaryMode, setSummaryMode] = useState('Daily')
  const [hoveredLabel, setHoveredLabel] = useState(null)

  const rangeMeta =
    REPORT_DATE_RANGES.find((r) => r.id === rangeId) ?? REPORT_DATE_RANGES[0]
  const currentData = REPORT_KPIS_BY_RANGE[rangeId] ?? REPORT_KPIS_BY_RANGE['7d']

  const highlightedPoint =
    currentData.curve.find((pt) => pt.label === (hoveredLabel ?? currentData.highlight)) ??
    currentData.curve[currentData.curve.length - 1]

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return RECENT_REPORTS
    return RECENT_REPORTS.filter((rep) => rep.title.toLowerCase().includes(q))
  }, [searchQuery])

  const handleDownloadReport = (report) => {
    const lines = [
      [`Fresh Sips POS — ${report.title}`],
      [`Generated: ${report.date}`],
      [],
      ['Metric', 'Value'],
      ['Total Sales', formatPKR(currentData.sales.value)],
      ['Total Orders', currentData.orders.value],
      ['Total Customers', currentData.customers.value],
      ['Total Profit', formatPKR(currentData.profit.value)],
    ]
    const csv = lines
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = report.filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    onNotify?.(`Downloaded ${report.title}.`)
  }

  const kpiCards = [
    {
      id: 'sales',
      title: 'Total Sales',
      value: formatPKR(currentData.sales.value),
      change: currentData.sales.change,
      icon: ShoppingCart,
      bg: 'bg-[#1b7f30]',
      points: [16, 22, 20, 29, 27, 36, 42, 48],
    },
    {
      id: 'orders',
      title: 'Total Orders',
      value: formatNumber(currentData.orders.value),
      change: currentData.orders.change,
      icon: ClipboardList,
      bg: 'bg-[#16742b]',
      points: [14, 18, 16, 24, 30, 28, 39, 44],
    },
    {
      id: 'customers',
      title: 'Total Customers',
      value: formatNumber(currentData.customers.value),
      change: currentData.customers.change,
      icon: Users,
      bg: 'bg-[#0f5822]',
      points: [20, 22, 26, 25, 34, 37, 45, 50],
    },
    {
      id: 'profit',
      title: 'Total Profit',
      value: formatPKR(currentData.profit.value),
      change: currentData.profit.change,
      icon: TrendingUp,
      bg: 'bg-[#0d4d1e]',
      points: [16, 24, 21, 31, 35, 38, 46, 52],
    },
  ]

  return (
    <div className="mx-auto w-full max-w-[1440px] flex-1 space-y-4 px-4 pt-2 pb-6 sm:px-6 lg:px-7">
      {/* Page Title Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <SignalBarsIcon size={28} />
          <div>
            <h1 className="text-[22px] leading-tight font-extrabold tracking-tight text-[#111827]">
              Reports &amp; Analytics
            </h1>
            <p className="text-[12px] font-medium text-[#4b5563]">
              Get detailed insights about your business performance
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            setRangeId((prev) => (prev === '7d' ? '30d' : prev === '30d' ? '3m' : '7d'))
          }
          className="inline-flex items-center gap-2 rounded-full border border-[#e3eae5] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#111827] shadow-sm transition hover:bg-[#f4f8f5]"
        >
          <Calendar className="h-4 w-4 text-[#146b28]" />
          <span>{rangeMeta.periodText}</span>
          <ChevronDown className="h-4 w-4 text-[#4b5563]" />
        </button>
      </div>

      {/* KPI Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.id}
              className="kpi-card relative flex min-h-[100px] items-start overflow-hidden px-4 pt-3.5 pb-3"
            >
              <div
                className={`mr-3.5 mt-1 flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full text-white shadow-[0_8px_16px_-8px_rgba(13,77,30,0.6)] ${card.bg}`}
              >
                <Icon className="h-[22px] w-[22px]" strokeWidth={2.2} />
              </div>

              <div className="relative z-10 min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-medium text-[#1f2937]">{card.title}</p>
                <p className="mt-0.5 truncate text-[21px] leading-tight font-extrabold tracking-tight text-[#111827] 2xl:text-[23px]">
                  {card.value}
                </p>
                <div className="mt-1 inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-[#16742b]">
                  <ArrowUp className="h-3 w-3" strokeWidth={2.5} />
                  <span>{card.change}</span>
                </div>
              </div>

              <div className="pointer-events-none absolute right-0 bottom-0 left-20 flex justify-end">
                <Sparkline id={card.id} points={card.points} stroke="#268337" />
              </div>
            </div>
          )
        })}
      </section>

      {/* Middle Row: Sales Overview + Sales by Category */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Sales Overview */}
        <div className="dashboard-card flex flex-col p-4 sm:p-5 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <SignalBarsIcon size={20} />
              <h2 className="text-[16px] font-bold tracking-tight text-[#111827]">
                Sales Overview
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {REPORT_DATE_RANGES.map((r) => {
                const isActive = rangeId === r.id
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRangeId(r.id)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-semibold transition ${
                      isActive
                        ? 'bg-[#d8f1dc] text-[#0f5a23]'
                        : 'bg-[#f4f7f5] text-[#374151] hover:bg-[#e8f0ea]'
                    }`}
                  >
                    <span>{r.label}</span>
                    {r.id === 'custom' && <ChevronDown className="h-3 w-3" />}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="relative mt-4 h-[230px] w-full flex-1">
            {!hoveredLabel && highlightedPoint && (
              <div className="pointer-events-none absolute top-2 right-[14%] z-10 hidden rounded-xl border border-[#e6ede8] bg-white px-3.5 py-1.5 text-center shadow-[0_10px_24px_-8px_rgba(10,66,26,0.18)] sm:block">
                <p className="text-[13px] font-bold text-[#111827]">
                  {formatPKR(highlightedPoint.value)}
                </p>
                <p className="text-[10.5px] font-medium text-[#6b7280]">{highlightedPoint.label}</p>
              </div>
            )}

            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={currentData.curve}
                margin={{ top: 18, right: 14, left: -12, bottom: 2 }}
                onMouseMove={(state) => {
                  if (state?.activeLabel) setHoveredLabel(state.activeLabel)
                }}
                onMouseLeave={() => setHoveredLabel(null)}
              >
                <defs>
                  <linearGradient id="reportSalesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1e8a36" stopOpacity={0.3} />
                    <stop offset="65%" stopColor="#3fa655" stopOpacity={0.12} />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#edf2ee" />
                <XAxis
                  dataKey="label"
                  axisLine={{ stroke: '#e6ede8' }}
                  tickLine={false}
                  tick={{ fill: '#374151', fontSize: 12, fontWeight: 500 }}
                  dy={6}
                />
                <YAxis
                  domain={currentData.yDomain}
                  ticks={currentData.yTicks}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (v === 0 ? '0k' : `${Math.round(v / 1000)}k`)}
                  tick={{ fill: '#374151', fontSize: 12, fontWeight: 500 }}
                />
                <Tooltip content={<AreaTooltip />} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#147528"
                  strokeWidth={2.5}
                  fill="url(#reportSalesFill)"
                  dot={{ r: 4.5, fill: '#147528', stroke: '#ffffff', strokeWidth: 2 }}
                  activeDot={{ r: 6.5, fill: '#147528', stroke: '#d8f1dc', strokeWidth: 4 }}
                />
                {!hoveredLabel && highlightedPoint && (
                  <ReferenceDot
                    x={highlightedPoint.label}
                    y={highlightedPoint.value}
                    r={6.5}
                    fill="#147528"
                    stroke="#d8f1dc"
                    strokeWidth={4}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sales by Category */}
        <div className="dashboard-card flex flex-col p-4 sm:p-5 xl:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PieChartIcon className="h-[19px] w-[19px] text-[#0f5a23]" strokeWidth={2.2} />
              <h2 className="text-[15.5px] font-bold text-[#111827]">Sales by Category</h2>
            </div>
            <button
              type="button"
              onClick={() => onNotify?.('Showing detailed category breakdown.')}
              className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[#1f2937] hover:text-[#16742b]"
            >
              <span>View Details</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="mt-4 flex flex-1 flex-col items-center justify-between gap-3 sm:flex-row">
            <div className="relative h-[150px] w-[150px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={REPORT_CATEGORIES}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    startAngle={90}
                    endAngle={-270}
                    paddingAngle={0.8}
                    stroke="none"
                  >
                    {REPORT_CATEGORIES.map((c) => (
                      <Cell key={c.name} fill={c.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[13.5px] font-extrabold text-[#111827]">
                  {formatPKR(currentData.sales.value)}
                </span>
                <span className="text-[10px] font-medium text-[#4b5563]">Total Sales</span>
              </div>
            </div>

            <div className="flex w-full min-w-0 flex-1 flex-col gap-2.5">
              {REPORT_CATEGORIES.map((cat) => (
                <div
                  key={cat.name}
                  className="flex items-center justify-between gap-2 text-[12.5px] whitespace-nowrap"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="font-medium text-[#1f2937]">{cat.name}</span>
                  </div>
                  <span className="font-bold text-[#111827]">{cat.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Row: Top Selling Items + Sales Summary + Recent Reports */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Top Selling Items */}
        <div className="dashboard-card flex flex-col p-4 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-[18px] w-[18px] text-[#156d29]" strokeWidth={2.2} />
              <h2 className="text-[15.5px] font-bold text-[#111827]">Top Selling Items</h2>
            </div>
            <button
              type="button"
              onClick={() => onNotify?.('Showing all top-selling products.')}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1f2937] hover:text-[#16742b]"
            >
              <span>View All</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="mt-3 flex flex-1 flex-col justify-between gap-2.5">
            {REPORT_TOP_ITEMS.map((item) => (
              <div key={item.id} className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#edf2ee] bg-white p-0.5">
                  <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold text-[#111827]">
                        {item.name}
                      </p>
                      <p className="text-[10.5px] font-medium text-[#6b7280]">
                        {formatNumber(item.sold)} sold
                      </p>
                    </div>
                    <span className="shrink-0 text-[13px] font-bold text-[#111827]">
                      {item.percentage}%
                    </span>
                  </div>
                  <div className="mt-1 h-[4.5px] w-full overflow-hidden rounded-full bg-[#e6ece7]">
                    <div
                      className="h-full rounded-full bg-[#1a8231]"
                      style={{ width: `${Math.min(100, item.percentage * 2.5)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sales Summary Stacked Bar Chart */}
        <div className="dashboard-card flex flex-col p-4 lg:col-span-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SignalBarsIcon size={18} />
              <h2 className="text-[15.5px] font-bold text-[#111827]">Sales Summary</h2>
            </div>

            <div className="flex items-center gap-1">
              {['Daily', 'Weekly', 'Monthly'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSummaryMode(mode)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    summaryMode === mode
                      ? 'bg-[#d8f1dc] text-[#0f5a23]'
                      : 'bg-[#f4f7f5] text-[#374151] hover:bg-[#e6efe8]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 h-[200px] w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={SALES_SUMMARY_SERIES[summaryMode]}
                margin={{ top: 10, right: 6, left: -18, bottom: 0 }}
                barCategoryGap="28%"
              >
                <CartesianGrid vertical={false} stroke="#edf2ee" />
                <XAxis
                  dataKey="label"
                  axisLine={{ stroke: '#e6ede8' }}
                  tickLine={false}
                  tick={{ fill: '#374151', fontSize: 11, fontWeight: 500 }}
                />
                <YAxis
                  domain={[0, 40000]}
                  ticks={[0, 10000, 20000, 30000, 40000]}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (v === 0 ? '0k' : `${Math.round(v / 1000)}k`)}
                  tick={{ fill: '#374151', fontSize: 11, fontWeight: 500 }}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(216, 241, 220, 0.3)' }}
                  formatter={(value) => formatPKR(value)}
                />
                <Bar dataKey="base" stackId="s" fill="#177f2f" radius={[0, 0, 2, 2]} />
                <Bar dataKey="top" stackId="s" fill="#52b85f" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Reports */}
        <div className="dashboard-card flex flex-col p-4 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="h-[18px] w-[18px] text-[#0f5a23]" strokeWidth={2.2} />
              <h2 className="text-[15.5px] font-bold text-[#111827]">Recent Reports</h2>
            </div>
            <button
              type="button"
              onClick={() => onNotify?.('Showing all generated reports.')}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1f2937] hover:text-[#16742b]"
            >
              <span>View All</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="mt-3 flex flex-1 flex-col justify-between divide-y divide-[#eff3f0]">
            {filteredReports.map((rep) => (
              <div key={rep.id} className="flex items-center gap-2.5 py-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#edf7ef]">
                  <ReportRowIcon type={rep.type} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-semibold text-[#111827]">
                    {rep.title}
                  </p>
                  <p className="truncate text-[10.5px] text-[#6b7280]">{rep.date}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDownloadReport(rep)}
                  className="shrink-0 rounded-full bg-[#ddf3e1] px-3 py-1 text-[11px] font-semibold text-[#156d29] transition hover:bg-[#c8ead0]"
                >
                  Download
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
