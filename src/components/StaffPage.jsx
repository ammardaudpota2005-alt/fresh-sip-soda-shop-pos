import React, { useMemo, useRef, useState } from 'react'
import {
  Users,
  Download,
  Plus,
  Star,
  Pause,
  ShieldCheck,
  ArrowUp,
  ArrowRight,
  ArrowLeft,
  Search,
  Phone,
  Eye,
  Pencil,
  Trash2,
  UserPlus,
  Upload,
  Save,
  Clock,
  LogOut,
  User,
  X,
} from 'lucide-react'
import {
  INITIAL_STAFF,
  INITIAL_STAFF_ACTIVITY,
  STAFF_ROLES,
  STAFF_STATUSES,
} from '../data/staffData'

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
        <linearGradient id={`stf-spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#stf-spark-${id})`} />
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

function makeInitials(name) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') || 'ST'
  )
}

function StatusBadge({ status }) {
  if (status === 'On Leave') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff1d9] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#b86e0c] whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-[#f59e0b]" />
        <span>On Leave</span>
      </span>
    )
  }
  if (status === 'Inactive') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef1ef] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#4b5563] whitespace-nowrap">
        <span className="h-1.5 w-1.5 rounded-full bg-[#9ca3af]" />
        <span>Inactive</span>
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

export default function StaffPage({ searchQuery = '', onNotify }) {
  const [staff, setStaff] = useState(INITIAL_STAFF)
  const [activities, setActivities] = useState(INITIAL_STAFF_ACTIVITY)
  const [statusFilter, setStatusFilter] = useState('All')
  const [localSearch, setLocalSearch] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [viewMember, setViewMember] = useState(null)
  const [form, setForm] = useState({
    name: '',
    phone: '',
    role: '',
    status: 'Active',
    photo: null,
  })

  const nameInputRef = useRef(null)
  const fileInputRef = useRef(null)

  const counts = useMemo(() => {
    return {
      total: staff.length,
      active: staff.filter((s) => s.status === 'Active').length,
      onLeave: staff.filter((s) => s.status === 'On Leave').length,
      inactive: staff.filter((s) => s.status === 'Inactive').length,
      admins: staff.filter((s) => s.role === 'Manager').length,
    }
  }, [staff])

  const filteredStaff = useMemo(() => {
    const q = (localSearch || searchQuery).trim().toLowerCase()
    return staff.filter((member) => {
      const matchesStatus = statusFilter === 'All' || member.status === statusFilter
      const matchesQuery =
        !q ||
        member.name.toLowerCase().includes(q) ||
        member.role.toLowerCase().includes(q) ||
        member.phone.toLowerCase().includes(q)
      return matchesStatus && matchesQuery
    })
  }, [staff, statusFilter, localSearch, searchQuery])

  const resetForm = () => {
    setEditingId(null)
    setForm({ name: '', phone: '', role: '', status: 'Active', photo: null })
  }

  const handleStartAdd = () => {
    resetForm()
    nameInputRef.current?.focus()
  }

  const handleStartEdit = (member) => {
    setEditingId(member.id)
    setForm({
      name: member.name,
      phone: member.phone,
      role: member.role,
      status: member.status,
      photo: member.photo,
    })
    nameInputRef.current?.focus()
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setForm((prev) => ({ ...prev, photo: reader.result }))
    reader.readAsDataURL(file)
  }

  const handleSaveStaff = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.phone.trim() || !form.role) {
      onNotify?.('Please fill all required fields.')
      return
    }
    const initials = makeInitials(form.name)

    if (editingId) {
      setStaff((prev) =>
        prev.map((m) =>
          m.id === editingId
            ? {
                ...m,
                name: form.name.trim(),
                initials,
                phone: form.phone.trim(),
                role: form.role,
                status: form.status,
                photo: form.photo,
              }
            : m
        )
      )
      setActivities((prev) => [
        {
          id: `sa-${Date.now()}`,
          type: 'edit',
          text: `Staff updated: ${form.name.trim()}`,
          initials,
          avatarBg: 'bg-[#1b7a2f]',
          time: 'Just now',
        },
        ...prev.slice(0, 2),
      ])
      onNotify?.(`Updated "${form.name.trim()}".`)
    } else {
      const todayLabel = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
      const newMember = {
        id: `stf-${Date.now()}`,
        name: form.name.trim(),
        initials,
        role: form.role,
        phone: form.phone.trim(),
        status: form.status,
        joinDate: todayLabel,
        avatarBg: 'bg-[#0f5a23]',
        photo: form.photo,
      }
      setStaff((prev) => [newMember, ...prev])
      setActivities((prev) => [
        {
          id: `sa-${Date.now()}`,
          type: 'add',
          text: `New staff added: ${newMember.name}`,
          initials,
          avatarBg: 'bg-[#0f5a23]',
          time: 'Just now',
        },
        ...prev.slice(0, 2),
      ])
      onNotify?.(`Added "${newMember.name}" to staff.`)
    }
    resetForm()
  }

  const handleDelete = (member) => {
    setStaff((prev) => prev.filter((m) => m.id !== member.id))
    if (editingId === member.id) resetForm()
    onNotify?.(`Removed "${member.name}" from staff list.`)
  }

  const handleExportStaff = () => {
    const lines = [
      ['Fresh Sips POS — Staff Report'],
      [],
      ['Name', 'Role', 'Phone', 'Status', 'Join Date'],
      ...staff.map((m) => [m.name, m.role, m.phone, m.status, m.joinDate]),
    ]
    const csv = lines
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'fresh-sips-staff.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    onNotify?.('Staff list exported as CSV.')
  }

  const kpiCards = [
    {
      id: 'total',
      title: 'Total Staff',
      value: counts.total,
      change: '↑ +1 new',
      icon: Users,
      points: [16, 20, 18, 25, 29, 34, 41, 46],
    },
    {
      id: 'active',
      title: 'Active Staff',
      value: counts.active,
      change: '↑ +1',
      icon: Star,
      filled: true,
      points: [15, 19, 22, 21, 28, 35, 42, 47],
    },
    {
      id: 'leave',
      title: 'On Leave',
      value: counts.onLeave,
      change: '→ 0',
      neutral: true,
      icon: Pause,
      points: [14, 18, 20, 26, 25, 32, 36, 40],
    },
    {
      id: 'admin',
      title: 'Admin Staff',
      value: counts.admins,
      change: '↑ +0',
      icon: ShieldCheck,
      points: [16, 18, 21, 24, 29, 32, 39, 44],
    },
  ]

  return (
    <div className="mx-auto w-full max-w-[1440px] flex-1 space-y-4 px-4 pt-2 pb-6 sm:px-6 lg:px-7">
      {/* Page Title Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Users className="h-8 w-8 text-[#0f5a23]" strokeWidth={2.2} />
          <div>
            <h1 className="text-[22px] leading-tight font-extrabold tracking-tight text-[#111827]">
              Staff Management
            </h1>
            <p className="text-[12px] font-medium text-[#4b5563]">
              Manage your employees and staff permissions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportStaff}
            className="inline-flex items-center gap-2 rounded-xl border border-[#dfe6e1] bg-white px-4 py-2 text-[13px] font-semibold text-[#111827] shadow-sm transition hover:bg-[#f4f8f5]"
          >
            <Download className="h-4 w-4 text-[#111827]" strokeWidth={2.2} />
            <span>Export Staff</span>
          </button>
          <button
            type="button"
            onClick={handleStartAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d4d1e] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(13,77,30,0.65)] transition hover:bg-[#14652a]"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            <span>Add Staff</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.id}
              className="kpi-card relative flex min-h-[100px] items-start overflow-hidden px-4 pt-3.5 pb-3"
            >
              <div className="mr-3.5 mt-1 flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full bg-[#126825] text-white shadow-[0_8px_16px_-8px_rgba(13,77,30,0.6)]">
                <Icon
                  className={`h-[22px] w-[22px] ${card.filled ? 'fill-white' : ''}`}
                  strokeWidth={2.3}
                />
              </div>

              <div className="relative z-10 min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-medium text-[#1f2937]">{card.title}</p>
                <p className="mt-0.5 text-[24px] leading-tight font-extrabold text-[#111827]">
                  {card.value}
                </p>
                <p
                  className={`mt-1 text-[11.5px] font-semibold ${
                    card.neutral ? 'text-[#4b5563]' : 'text-[#16742b]'
                  }`}
                >
                  {card.change}
                </p>
              </div>

              <div className="pointer-events-none absolute right-0 bottom-0 left-20 flex justify-end">
                <Sparkline id={card.id} points={card.points} stroke="#268337" />
              </div>
            </div>
          )
        })}
      </section>

      {/* Main Content: Staff Table + Right Add/Edit Form & Activity */}
      <section className="flex flex-col gap-4 xl:flex-row xl:items-start">
        {/* LEFT: Staff Table Card */}
        <div className="dashboard-card flex min-w-0 flex-1 flex-col p-4 sm:p-5">
          {/* Filters + Search */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'All', label: `All Staff (${counts.total})`, dot: null },
                { id: 'Active', label: `Active (${counts.active})`, dot: 'bg-[#1fa03c]' },
                { id: 'On Leave', label: `On Leave (${counts.onLeave})`, dot: 'bg-[#f59e0b]' },
                { id: 'Inactive', label: `Inactive (${counts.inactive})`, dot: 'bg-[#9ca3af]' },
              ].map((pill) => {
                const isActive = statusFilter === pill.id
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setStatusFilter(pill.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition ${
                      isActive
                        ? 'border-[#126825] bg-[#126825] text-white'
                        : 'border-[#e6ede8] bg-[#f8faf8] text-[#1f2937] hover:bg-[#edf3ee]'
                    }`}
                  >
                    {pill.dot && <span className={`h-2 w-2 rounded-full ${pill.dot}`} />}
                    {pill.id === 'All' && <Users className="h-3.5 w-3.5" />}
                    <span>{pill.label}</span>
                  </button>
                )
              })}
            </div>

            <div className="relative w-full sm:w-52">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#6b7280]" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search by name or role..."
                className="w-full rounded-full border border-[#e3eae5] bg-white py-1.5 pr-3 pl-8 text-[12px] text-[#111827] placeholder-[#6b7280] outline-none focus:border-[#1b7a2f]"
              />
            </div>
          </div>

          {/* Table */}
          <div className="mt-4 overflow-x-auto">
            <table className="w-full table-auto border-collapse text-left">
              <thead>
                <tr className="border-b border-[#edf2ee] text-[11px] font-bold text-[#1f2937]">
                  <th className="py-2.5 pr-1.5">#</th>
                  <th className="py-2.5 pr-1.5">Avatar</th>
                  <th className="py-2.5 pr-1.5">Name</th>
                  <th className="py-2.5 pr-1.5">Role</th>
                  <th className="py-2.5 pr-1.5">Phone</th>
                  <th className="py-2.5 pr-1.5">Status</th>
                  <th className="py-2.5 pr-1.5">Join Date</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eff3f0]">
                {filteredStaff.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-[13px] text-[#6b7280]">
                      No staff members match your search.
                    </td>
                  </tr>
                ) : (
                  filteredStaff.map((member, idx) => (
                    <tr key={member.id} className="h-[48px] transition hover:bg-[#f7faf8]">
                      <td className="py-1.5 pr-1.5 text-[11.5px] font-medium text-[#4b5563]">
                        {idx + 1}
                      </td>
                      <td className="py-1.5 pr-1.5">
                        {member.photo ? (
                          <img
                            src={member.photo}
                            alt={member.name}
                            className="h-8 w-8 rounded-full border border-[#e3eae5] object-cover"
                          />
                        ) : (
                          <span
                            className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold text-white ${member.avatarBg}`}
                          >
                            {member.initials}
                          </span>
                        )}
                      </td>
                      <td className="py-1.5 pr-1.5 text-[12px] font-semibold whitespace-nowrap text-[#111827]">
                        {member.name}
                      </td>
                      <td className="py-1.5 pr-1.5 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                            member.role === 'Manager'
                              ? 'bg-[#0f5a23] text-white'
                              : 'bg-[#e3f4e6] text-[#156d29]'
                          }`}
                        >
                          {member.role}
                        </span>
                      </td>
                      <td className="py-1.5 pr-1.5 text-[11.5px] font-medium whitespace-nowrap text-[#374151]">
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3 w-3 text-[#156d29]" />
                          {member.phone}
                        </span>
                      </td>
                      <td className="py-1.5 pr-1.5 whitespace-nowrap">
                        <StatusBadge status={member.status} />
                      </td>
                      <td className="py-1.5 pr-1.5 text-[11.5px] font-medium whitespace-nowrap text-[#374151]">
                        {member.joinDate}
                      </td>
                      <td className="py-1.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewMember(member)}
                            className="flex h-6 w-6 items-center justify-center rounded-lg border border-[#e5ebe7] bg-white text-[#1f2937] hover:bg-[#f2f7f3]"
                            aria-label="View staff"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStartEdit(member)}
                            className="flex h-6 w-6 items-center justify-center rounded-lg border border-[#e5ebe7] bg-white text-[#1f2937] hover:bg-[#f2f7f3]"
                            aria-label="Edit staff"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(member)}
                            className="flex h-6 w-6 items-center justify-center rounded-lg border border-[#f8dcdc] bg-[#fff6f6] text-[#d32f2f] hover:bg-[#fde8e8]"
                            aria-label="Delete staff"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf2ee] pt-3">
            <p className="text-[12px] font-medium text-[#4b5563]">
              Showing {filteredStaff.length === 0 ? 0 : 1} to {filteredStaff.length} of{' '}
              {staff.length} staff members
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#e3eae5] bg-white text-[#374151]"
                aria-label="Previous page"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0f5a23] text-[12px] font-semibold text-white">
                1
              </span>
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#e3eae5] bg-white text-[#374151]"
                aria-label="Next page"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Add/Edit Staff Form + Recent Activity */}
        <aside className="flex w-full shrink-0 flex-col gap-4 xl:w-[300px] 2xl:w-[320px]">
          {/* Add New Staff Form Card */}
          <div className="dashboard-card p-4">
            <div className="flex items-center justify-between border-b border-[#edf2ee] pb-2.5">
              <div className="flex items-center gap-2">
                <UserPlus className="h-[18px] w-[18px] text-[#0f5a23]" strokeWidth={2.3} />
                <h2 className="text-[15px] font-bold text-[#111827]">
                  {editingId ? 'Edit Staff' : 'Add New Staff'}
                </h2>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-[11px] font-semibold text-[#6b7280] hover:text-[#111827]"
                >
                  Cancel
                </button>
              )}
            </div>

            <form className="mt-3 space-y-2.5" onSubmit={handleSaveStaff}>
              <label className="block text-[11.5px] font-semibold text-[#1f2937]">
                Full Name <span className="text-[#c62828]">*</span>
                <input
                  ref={nameInputRef}
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Enter staff name"
                  className="mt-1 w-full rounded-xl border border-[#dfe6e1] px-3 py-2 text-[12.5px] font-normal outline-none focus:border-[#1b7a2f]"
                />
              </label>

              <label className="block text-[11.5px] font-semibold text-[#1f2937]">
                Phone Number <span className="text-[#c62828]">*</span>
                <input
                  type="text"
                  required
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="Enter phone number"
                  className="mt-1 w-full rounded-xl border border-[#dfe6e1] px-3 py-2 text-[12.5px] font-normal outline-none focus:border-[#1b7a2f]"
                />
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block text-[11.5px] font-semibold text-[#1f2937]">
                  Role <span className="text-[#c62828]">*</span>
                  <select
                    required
                    value={form.role}
                    onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#dfe6e1] bg-white px-2.5 py-2 text-[12px] font-medium outline-none focus:border-[#1b7a2f]"
                  >
                    <option value="">Select role</option>
                    {STAFF_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-[11.5px] font-semibold text-[#1f2937]">
                  Status
                  <select
                    value={form.status}
                    onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#dfe6e1] bg-white px-2.5 py-2 text-[12px] font-medium outline-none focus:border-[#1b7a2f]"
                  >
                    {STAFF_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div>
                <p className="text-[11.5px] font-semibold text-[#1f2937]">Profile Photo</p>
                <div className="mt-1.5 flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e6ece8] text-[#6b7280]">
                    {form.photo ? (
                      <img src={form.photo} alt="Preview" className="h-full w-full object-cover" />
                    ) : (
                      <User className="h-6 w-6" />
                    )}
                  </div>
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#dfe6e1] bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[#111827] hover:bg-[#f4f8f5]"
                    >
                      <Upload className="h-3.5 w-3.5 text-[#156d29]" />
                      <span>Upload Photo</span>
                    </button>
                    <p className="mt-0.5 text-[10px] text-[#6b7280]">JPG, PNG (Max 2MB)</p>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f5a23] py-2.5 text-[13px] font-bold text-white shadow-[0_8px_18px_-8px_rgba(13,77,30,0.65)] transition hover:bg-[#166e29]"
              >
                <Save className="h-4 w-4" />
                <span>{editingId ? 'Update Staff' : 'Save Staff'}</span>
              </button>
            </form>
          </div>

          {/* Recent Activity Card */}
          <div className="dashboard-card p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="h-[18px] w-[18px] text-[#0f5a23]" strokeWidth={2.2} />
                <h2 className="text-[15px] font-bold text-[#111827]">Recent Activity</h2>
              </div>
              <button
                type="button"
                onClick={() => onNotify?.('Showing latest staff activity.')}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1f2937] hover:text-[#16742b]"
              >
                <span>View All</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="mt-3 divide-y divide-[#eff3f0]">
              {activities.map((act) => (
                <div key={act.id} className="flex items-center gap-2.5 py-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#edf7ef] text-[#156d29]">
                    {act.type === 'add' ? (
                      <Plus className="h-3.5 w-3.5" strokeWidth={2.6} />
                    ) : act.type === 'edit' ? (
                      <Pencil className="h-3 w-3" />
                    ) : (
                      <LogOut className="h-3 w-3" />
                    )}
                  </span>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10.5px] font-bold text-white ${act.avatarBg}`}
                  >
                    {act.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-semibold text-[#111827]">
                      {act.text}
                    </p>
                    <p className="text-[10px] text-[#6b7280]">{act.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </section>

      {/* View Staff Details Modal */}
      {viewMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
          onClick={() => setViewMember(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#e6ede8] bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#edf2ee] pb-3">
              <h3 className="text-[16px] font-bold text-[#111827]">Staff Profile</h3>
              <button
                type="button"
                onClick={() => setViewMember(null)}
                className="rounded-lg p-1 text-[#6b7280] hover:bg-[#f3f6f4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 flex flex-col items-center text-center">
              {viewMember.photo ? (
                <img
                  src={viewMember.photo}
                  alt={viewMember.name}
                  className="h-16 w-16 rounded-full object-cover"
                />
              ) : (
                <span
                  className={`flex h-16 w-16 items-center justify-center rounded-full text-[20px] font-extrabold text-white ${viewMember.avatarBg}`}
                >
                  {viewMember.initials}
                </span>
              )}
              <p className="mt-2.5 text-[16px] font-bold text-[#111827]">{viewMember.name}</p>
              <span className="mt-1 rounded-full bg-[#e3f4e6] px-3 py-0.5 text-[11.5px] font-semibold text-[#156d29]">
                {viewMember.role}
              </span>
            </div>
            <div className="mt-4 space-y-2 rounded-xl bg-[#f7faf8] p-3 text-[12.5px]">
              <div className="flex justify-between">
                <span className="text-[#6b7280]">Phone</span>
                <span className="font-semibold text-[#111827]">{viewMember.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6b7280]">Status</span>
                <StatusBadge status={viewMember.status} />
              </div>
              <div className="flex justify-between">
                <span className="text-[#6b7280]">Join Date</span>
                <span className="font-semibold text-[#111827]">{viewMember.joinDate}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
