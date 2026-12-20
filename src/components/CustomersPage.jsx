import React, { useMemo, useState } from 'react'
import {
  Users,
  ShoppingCart,
  Star,
  Heart,
  ArrowUp,
  ChevronDown,
  Plus,
  Phone,
  Eye,
  Pencil,
  Trash2,
  Crown,
  User,
  Mail,
  MapPin,
  Wallet,
  History,
  Gift,
  Zap,
  Upload,
  Download,
  Clock,
  ArrowLeft,
  ArrowRight,
  X,
} from 'lucide-react'
import { INITIAL_CUSTOMERS, CUSTOMER_TOTALS_BASE } from '../data/customersData'
import { formatNumber, formatPKR } from '../utils/formatters'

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
        <linearGradient id={`cust-spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#cust-spark-${id})`} />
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

function StatusPill({ status }) {
  if (status === 'VIP') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#fef0d4] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#b86b07] whitespace-nowrap">
        <Crown className="h-3 w-3 fill-[#f5a623] text-[#d98a10]" />
        <span>VIP</span>
      </span>
    )
  }
  if (status === 'Loyalty') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#f1e9fd] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#6d28d9] whitespace-nowrap">
        <Star className="h-3 w-3 fill-[#7c3aed] text-[#7c3aed]" />
        <span>Loyalty</span>
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ddf3e1] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#156d29] whitespace-nowrap">
      <span className="h-1.5 w-1.5 rounded-full bg-[#1fa03c]" />
      <span>Active</span>
    </span>
  )
}

function makeInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || 'CU'
}

export default function CustomersPage({ searchQuery = '', onNotify }) {
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS)
  const [typeFilter, setTypeFilter] = useState('All')
  const [selectedId, setSelectedId] = useState(INITIAL_CUSTOMERS[0].id)
  const [currentPage, setCurrentPage] = useState(1)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: 'Lahore, Pakistan',
    type: 'Regular',
  })

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return customers.filter((c) => {
      const matchesType = typeFilter === 'All' || c.type === typeFilter
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.status.toLowerCase().includes(q)
      return matchesType && matchesQuery
    })
  }, [customers, typeFilter, searchQuery])

  const selectedCustomer =
    customers.find((c) => c.id === selectedId) ?? filteredCustomers[0] ?? customers[0]

  const addedDelta = customers.length - INITIAL_CUSTOMERS.length

  const kpiCards = [
    {
      id: 'total',
      title: 'Total Customers',
      value: formatNumber(CUSTOMER_TOTALS_BASE.total + addedDelta),
      change: '+12%',
      icon: Users,
      points: [16, 20, 19, 27, 25, 36, 42, 48],
    },
    {
      id: 'repeat',
      title: 'Repeat Customers',
      value: formatNumber(CUSTOMER_TOTALS_BASE.repeat),
      change: '+18%',
      icon: ShoppingCart,
      points: [14, 18, 22, 20, 29, 34, 41, 47],
    },
    {
      id: 'loyalty',
      title: 'Loyalty Members',
      value: formatNumber(CUSTOMER_TOTALS_BASE.loyalty),
      change: '+20%',
      icon: Star,
      filled: true,
      points: [15, 21, 18, 25, 31, 35, 43, 49],
    },
    {
      id: 'active',
      title: 'Active Customers',
      value: formatNumber(CUSTOMER_TOTALS_BASE.active + addedDelta),
      change: '+14%',
      icon: Heart,
      filled: true,
      points: [17, 20, 24, 22, 30, 36, 40, 46],
    },
  ]

  const openAddModal = () => {
    setForm({
      name: '',
      phone: '',
      email: '',
      city: 'Lahore, Pakistan',
      type: 'Regular',
    })
    setModal({ type: 'add' })
  }

  const openEditModal = (customer) => {
    setForm({
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
      email: customer.email,
      city: customer.city,
      type: customer.type,
    })
    setModal({ type: 'edit' })
  }

  const handleSaveCustomer = (e) => {
    e.preventDefault()
    const status = form.type === 'VIP' ? 'VIP' : form.type === 'Loyalty' ? 'Loyalty' : 'Active'
    if (modal?.type === 'add') {
      const newCust = {
        id: `cust-${Date.now()}`,
        initials: makeInitials(form.name),
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || 'customer@freshsips.pk',
        city: form.city.trim() || 'Lahore, Pakistan',
        totalOrders: 0,
        totalSpent: 0,
        status,
        type: form.type,
        points: 0,
        lastOrder: 'Just added',
        history: [],
      }
      setCustomers((prev) => [newCust, ...prev])
      setSelectedId(newCust.id)
      onNotify?.(`Added customer "${newCust.name}".`)
    } else if (modal?.type === 'edit') {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === form.id
            ? {
                ...c,
                initials: makeInitials(form.name),
                name: form.name.trim(),
                phone: form.phone.trim(),
                email: form.email.trim(),
                city: form.city.trim(),
                type: form.type,
                status,
              }
            : c
        )
      )
      onNotify?.(`Updated "${form.name}".`)
    }
    setModal(null)
  }

  const handleDelete = (customer) => {
    setCustomers((prev) => prev.filter((c) => c.id !== customer.id))
    if (selectedId === customer.id) {
      const next = customers.find((c) => c.id !== customer.id)
      setSelectedId(next?.id ?? null)
    }
    onNotify?.(`Removed "${customer.name}".`)
  }

  const handleExportCSV = () => {
    const lines = [
      ['Fresh Sips POS — Customers Export'],
      [],
      ['Name', 'Phone', 'Email', 'City', 'Type', 'Orders', 'Total Spent'],
      ...customers.map((c) => [
        c.name,
        c.phone,
        c.email,
        c.city,
        c.type,
        c.totalOrders,
        formatPKR(c.totalSpent),
      ]),
    ]
    const csv = lines
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'fresh-sips-customers.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    onNotify?.('Customers exported as CSV.')
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] flex-1 space-y-4 px-4 pt-2 pb-6 sm:px-6 lg:px-7">
      {/* KPI Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.id}
              className="kpi-card relative flex min-h-[100px] items-start overflow-hidden px-4 pt-3.5 pb-3"
            >
              <div className="mr-3.5 mt-1 flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full bg-[#0f6423] text-white shadow-[0_8px_16px_-8px_rgba(13,77,30,0.6)]">
                <Icon
                  className={`h-[22px] w-[22px] ${card.filled ? 'fill-white' : ''}`}
                  strokeWidth={2.2}
                />
              </div>

              <div className="relative z-10 min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-medium text-[#1f2937]">{card.title}</p>
                <p className="mt-0.5 truncate text-[23px] leading-tight font-extrabold tracking-tight text-[#111827]">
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

      {/* Main Content: Customer List + Details & Loyalty */}
      <section className="flex flex-col gap-4 xl:flex-row xl:items-start">
        {/* LEFT: Customer List Card */}
        <div className="dashboard-card flex min-w-0 flex-1 flex-col p-4 sm:p-5">
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[#0f5a23]" strokeWidth={2.3} />
              <h2 className="text-[16.5px] font-extrabold tracking-tight text-[#111827]">
                Customer List
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setTypeFilter('All')
                  setCurrentPage(1)
                }}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition ${
                  typeFilter === 'All'
                    ? 'bg-[#d8f1dc] text-[#0f5a23]'
                    : 'bg-[#f4f7f5] text-[#374151] hover:bg-[#e6efe8]'
                }`}
              >
                <span>All Customers</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {['Regular', 'VIP', 'Loyalty'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setTypeFilter(t)
                    setCurrentPage(1)
                  }}
                  className={`rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition ${
                    typeFilter === t
                      ? 'bg-[#0f5a23] text-white'
                      : 'bg-[#f4f7f5] text-[#374151] hover:bg-[#e6efe8]'
                  }`}
                >
                  {t}
                </button>
              ))}

              <button
                type="button"
                onClick={openAddModal}
                className="ml-1 inline-flex items-center gap-1 rounded-xl bg-[#0d4d1e] px-3 py-1.5 text-[12px] font-semibold text-white shadow-sm transition hover:bg-[#14652a]"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2.6} />
                <span>Add Customer</span>
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="mt-4 overflow-x-auto">
            <table className="w-full table-auto border-collapse text-left">
              <thead>
                <tr className="border-b border-[#edf2ee] text-[11px] font-bold text-[#1f2937]">
                  <th className="py-2.5 pr-1.5">#</th>
                  <th className="py-2.5 pr-1.5">Customer</th>
                  <th className="py-2.5 pr-1.5">Phone</th>
                  <th className="py-2.5 pr-1.5 text-center">Orders</th>
                  <th className="py-2.5 pr-1.5">Total Spent</th>
                  <th className="py-2.5 pr-1.5">Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eff3f0]">
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-[13px] text-[#6b7280]">
                      No customers match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.slice(0, 8).map((customer, idx) => {
                    const isSelected = selectedCustomer?.id === customer.id
                    return (
                      <tr
                        key={customer.id}
                        onClick={() => setSelectedId(customer.id)}
                        className={`h-[46px] cursor-pointer transition ${
                          isSelected ? 'bg-[#edf7ef]/70' : 'hover:bg-[#f7faf8]'
                        }`}
                      >
                        <td className="py-1.5 pr-1.5 text-[11.5px] font-medium text-[#4b5563]">
                          {idx + 1}
                        </td>
                        <td className="py-1.5 pr-1.5 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0f5a23] text-[10.5px] font-bold text-white">
                              {customer.initials}
                            </span>
                            <span className="text-[12px] font-semibold text-[#111827]">
                              {customer.name}
                            </span>
                          </div>
                        </td>
                        <td className="py-1.5 pr-1.5 text-[11.5px] font-medium whitespace-nowrap text-[#374151]">
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3 w-3 text-[#156d29]" />
                            {customer.phone}
                          </span>
                        </td>
                        <td className="py-1.5 pr-1.5 text-center text-[12px] font-semibold text-[#111827]">
                          {customer.totalOrders}
                        </td>
                        <td className="py-1.5 pr-1.5 text-[11.5px] font-semibold whitespace-nowrap text-[#111827]">
                          {formatPKR(customer.totalSpent)}
                        </td>
                        <td className="py-1.5 pr-1.5 whitespace-nowrap">
                          <StatusPill status={customer.status} />
                        </td>
                        <td
                          className="py-1.5 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedId(customer.id)}
                              className="flex h-6 w-6 items-center justify-center rounded-lg border border-[#e5ebe7] bg-white text-[#1f2937] hover:bg-[#f2f7f3]"
                              aria-label="View customer"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(customer)}
                              className="flex h-6 w-6 items-center justify-center rounded-lg border border-[#e5ebe7] bg-white text-[#1f2937] hover:bg-[#f2f7f3]"
                              aria-label="Edit customer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(customer)}
                              className="flex h-6 w-6 items-center justify-center rounded-lg border border-[#f8dcdc] bg-[#fff6f6] text-[#d32f2f] hover:bg-[#fde8e8]"
                              aria-label="Delete customer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf2ee] pt-3">
            <p className="text-[12px] font-medium text-[#4b5563]">
              Showing 1 to {Math.min(8, filteredCustomers.length)} of{' '}
              {typeFilter === 'All' && !searchQuery
                ? formatNumber(CUSTOMER_TOTALS_BASE.total + addedDelta)
                : filteredCustomers.length}{' '}
              customers
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage(1)}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#e3eae5] bg-white text-[#374151] hover:bg-[#f2f7f3]"
                aria-label="Previous page"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              {[1, 2, 3].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCurrentPage(p)}
                  className={`flex h-7 w-7 items-center justify-center rounded-lg text-[12px] font-semibold ${
                    currentPage === p
                      ? 'bg-[#0f5a23] text-white'
                      : 'border border-[#e3eae5] bg-white text-[#374151] hover:bg-[#f2f7f3]'
                  }`}
                >
                  {p}
                </button>
              ))}
              <span className="px-1 text-[12px] text-[#6b7280]">...</span>
              <span className="flex h-7 min-w-[32px] items-center justify-center rounded-lg border border-[#e3eae5] bg-white px-1.5 text-[12px] font-semibold text-[#374151]">
                157
              </span>
              <button
                type="button"
                onClick={() => onNotify?.('Showing sample customers for demo pagination.')}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#e3eae5] bg-white text-[#374151] hover:bg-[#f2f7f3]"
                aria-label="Next page"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Customer Details + Loyalty Program */}
        <aside className="flex w-full shrink-0 flex-col gap-4 xl:w-[300px] 2xl:w-[320px]">
          {selectedCustomer && (
            <div className="dashboard-card p-4">
              <div className="flex items-center gap-2 border-b border-[#edf2ee] pb-2.5">
                <User className="h-4 w-4 text-[#0f5a23]" strokeWidth={2.5} />
                <h2 className="text-[15px] font-bold text-[#111827]">Customer Details</h2>
              </div>

              {/* Avatar + Info */}
              <div className="mt-3.5 flex items-start gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#0d4d1e] text-[19px] font-extrabold text-white shadow-sm">
                  {selectedCustomer.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[15px] font-extrabold text-[#111827]">
                      {selectedCustomer.name}
                    </p>
                    <StatusPill status={selectedCustomer.status} />
                  </div>
                  <div className="mt-1.5 space-y-1 text-[11.5px] font-medium text-[#374151]">
                    <p className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-[#156d29]" />
                      {selectedCustomer.phone}
                    </p>
                    <p className="flex items-center gap-1.5 truncate">
                      <Mail className="h-3.5 w-3.5 text-[#156d29]" />
                      <span className="truncate">{selectedCustomer.email}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#156d29]" />
                      {selectedCustomer.city}
                    </p>
                  </div>
                </div>
              </div>

              {/* Mini Stats */}
              <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#edf2ee] pt-3">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4 text-[#156d29]" />
                  <div>
                    <p className="text-[14px] leading-tight font-extrabold text-[#111827]">
                      {selectedCustomer.totalOrders}
                    </p>
                    <p className="text-[10.5px] text-[#6b7280]">Total Orders</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-[#156d29]" />
                  <div>
                    <p className="text-[14px] leading-tight font-extrabold text-[#111827]">
                      {formatPKR(selectedCustomer.totalSpent)}
                    </p>
                    <p className="text-[10.5px] text-[#6b7280]">Total Spent</p>
                  </div>
                </div>
              </div>

              {/* Type Row */}
              <div className="mt-3 flex items-center justify-between text-[12px]">
                <span className="font-semibold text-[#1f2937]">Customer Type</span>
                <span className="rounded-full bg-[#ddf3e1] px-3 py-0.5 text-[11px] font-semibold text-[#156d29]">
                  {selectedCustomer.type}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="mt-3.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(selectedCustomer)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#e3eae5] bg-white py-2 text-[12px] font-semibold text-[#111827] hover:bg-[#f4f8f5]"
                >
                  <Pencil className="h-3.5 w-3.5 text-[#156d29]" />
                  <span>Edit Customer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModal({ type: 'history', customer: selectedCustomer })}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#e3eae5] bg-white py-2 text-[12px] font-semibold text-[#111827] hover:bg-[#f4f8f5]"
                >
                  <History className="h-3.5 w-3.5 text-[#156d29]" />
                  <span>View History</span>
                </button>
              </div>
            </div>
          )}

          {/* Loyalty Program Card */}
          <div className="dashboard-card p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Gift className="h-[18px] w-[18px] text-[#0f5a23]" strokeWidth={2.2} />
                <h2 className="text-[15px] font-bold text-[#111827]">Loyalty Program</h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  selectedCustomer && setModal({ type: 'history', customer: selectedCustomer })
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1f2937] hover:text-[#16742b]"
              >
                <span>View Details</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="mt-3 flex items-center gap-2.5 rounded-2xl bg-[#e7f5ea] p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#15803d] text-white shadow-sm">
                <Star className="h-5 w-5 fill-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-extrabold text-[#111827]">
                  {selectedCustomer?.points ?? 356} Points
                </p>
                <p className="text-[10.5px] leading-tight text-[#4b5563]">
                  Points can be redeemed for discounts!
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#ffb74d] to-[#f57c00] text-white shadow-sm">
                <Gift className="h-5 w-5" />
              </div>
            </div>
          </div>
        </aside>
      </section>

      {/* Bottom Row: Quick Actions + Recent Customers */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="dashboard-card p-4 lg:col-span-7">
          <div className="flex items-center gap-2">
            <Zap className="h-[18px] w-[18px] fill-[#1b7a2f] text-[#1b7a2f]" />
            <h2 className="text-[15.5px] font-bold text-[#111827]">Quick Actions</h2>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d4d1e] px-4 py-2.5 text-[12.5px] font-semibold text-white shadow-sm transition hover:bg-[#14652a]"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              <span>Add Customer</span>
            </button>
            <button
              type="button"
              onClick={() => onNotify?.('CSV import dialog will connect to backend API.')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3eae5] bg-white px-4 py-2.5 text-[12.5px] font-semibold text-[#111827] hover:bg-[#f4f8f5]"
            >
              <Upload className="h-4 w-4 text-[#0f5a23]" />
              <span>Import Customers</span>
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e3eae5] bg-white px-4 py-2.5 text-[12.5px] font-semibold text-[#111827] hover:bg-[#f4f8f5]"
            >
              <Download className="h-4 w-4 text-[#0f5a23]" />
              <span>Export Customers</span>
            </button>
          </div>
        </div>

        <div className="dashboard-card p-4 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="h-[18px] w-[18px] text-[#0f5a23]" strokeWidth={2.2} />
              <h2 className="text-[15.5px] font-bold text-[#111827]">Recent Customers</h2>
            </div>
            <button
              type="button"
              onClick={() => setTypeFilter('All')}
              className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#1f2937] hover:text-[#16742b]"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-[#f6faf7] px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0d4d1e] text-[12px] font-bold text-white">
                MK
              </span>
              <span className="text-[13px] font-semibold text-[#111827]">Muhammad Khan</span>
            </div>
            <span className="text-[11.5px] font-medium text-[#6b7280]">2 min ago</span>
            <span className="rounded-full bg-[#ddf3e1] px-2.5 py-1 text-[11px] font-semibold text-[#156d29]">
              New Order
            </span>
          </div>
        </div>
      </section>

      {/* Add / Edit / History Modal */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
          onClick={() => setModal(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#e6ede8] bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#edf2ee] pb-3">
              <h3 className="text-[16px] font-bold text-[#111827]">
                {modal.type === 'add'
                  ? 'Add New Customer'
                  : modal.type === 'edit'
                    ? 'Edit Customer'
                    : `${modal.customer.name} — Order History`}
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-lg p-1 text-[#6b7280] hover:bg-[#f3f6f4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {modal.type === 'history' ? (
              <div className="mt-4 space-y-2.5">
                {modal.customer.history.length === 0 ? (
                  <p className="py-6 text-center text-[13px] text-[#6b7280]">
                    No order history yet.
                  </p>
                ) : (
                  modal.customer.history.map((h) => (
                    <div
                      key={h.id}
                      className="flex items-center justify-between rounded-xl border border-[#edf2ee] px-3 py-2.5 text-[12.5px]"
                    >
                      <div>
                        <p className="font-bold text-[#111827]">{h.id}</p>
                        <p className="text-[11.5px] text-[#4b5563]">{h.items}</p>
                        <p className="text-[10.5px] text-[#9ca3af]">{h.date}</p>
                      </div>
                      <span className="font-bold text-[#156d29]">{formatPKR(h.amount)}</span>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <form className="mt-4 space-y-3" onSubmit={handleSaveCustomer}>
                <label className="block text-[12px] font-medium text-[#374151]">
                  Full Name
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Usman Ali"
                    className="mt-1 w-full rounded-xl border border-[#dde5df] px-3 py-2 text-[13px] outline-none focus:border-[#1b7a2f]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-[12px] font-medium text-[#374151]">
                    Phone
                    <input
                      required
                      type="text"
                      value={form.phone}
                      onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                      placeholder="0300-1234567"
                      className="mt-1 w-full rounded-xl border border-[#dde5df] px-3 py-2 text-[13px] outline-none focus:border-[#1b7a2f]"
                    />
                  </label>
                  <label className="block text-[12px] font-medium text-[#374151]">
                    Customer Type
                    <select
                      value={form.type}
                      onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#dde5df] px-3 py-2 text-[13px] outline-none focus:border-[#1b7a2f]"
                    >
                      <option value="Regular">Regular</option>
                      <option value="VIP">VIP</option>
                      <option value="Loyalty">Loyalty</option>
                    </select>
                  </label>
                </div>

                <label className="block text-[12px] font-medium text-[#374151]">
                  Email
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="customer@gmail.com"
                    className="mt-1 w-full rounded-xl border border-[#dde5df] px-3 py-2 text-[13px] outline-none focus:border-[#1b7a2f]"
                  />
                </label>

                <label className="block text-[12px] font-medium text-[#374151]">
                  City
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#dde5df] px-3 py-2 text-[13px] outline-none focus:border-[#1b7a2f]"
                  />
                </label>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="rounded-xl bg-[#f3f6f4] px-4 py-2 text-[13px] font-semibold text-[#374151] hover:bg-[#e5ece7]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#0d4d1e] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#14652a]"
                  >
                    {modal.type === 'add' ? 'Add Customer' : 'Save Changes'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
