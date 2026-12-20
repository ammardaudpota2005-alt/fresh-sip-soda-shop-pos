import React, { useMemo, useState } from 'react'
import {
  ShoppingCart,
  Check,
  Clock,
  X,
  ArrowUp,
  ArrowDown,
  ClipboardList,
  ChevronDown,
  CheckCircle2,
  Hourglass,
  XCircle,
  MoreVertical,
  Info,
  Calendar,
  User,
  Printer,
  ReceiptText,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react'
import {
  INITIAL_ORDERS_LIST,
  ORDER_STATUSES,
  ORDER_SUMMARY_BASE,
} from '../data/ordersData'
import { formatPKR } from '../utils/formatters'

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
        <linearGradient id={`ord-spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#ord-spark-${id})`} />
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

function StatusBadge({ status }) {
  const styles = {
    Completed: {
      bg: 'bg-[#ddf3e1] text-[#156d29]',
      icon: CheckCircle2,
    },
    Ready: {
      bg: 'bg-[#e3effd] text-[#1d5ec4]',
      icon: CheckCircle2,
    },
    Preparing: {
      bg: 'bg-[#fef2da] text-[#b4690e]',
      icon: Clock,
    },
    Pending: {
      bg: 'bg-[#fff3dc] text-[#b86e0c]',
      icon: Hourglass,
    },
    Cancelled: {
      bg: 'bg-[#fde5e5] text-[#c62828]',
      icon: XCircle,
    },
  }
  const config = styles[status] ?? styles.Pending
  const Icon = config.icon
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap ${config.bg}`}
    >
      <Icon className="h-3 w-3 shrink-0" strokeWidth={2.2} />
      <span>{status}</span>
    </span>
  )
}

function formatPKRDecimal(value) {
  const num = Number(value) || 0
  return `PKR ${num.toLocaleString('en-PK', {
    minimumFractionDigits: Number.isInteger(num) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`
}

export default function OrdersPage({ searchQuery = '', onNotify }) {
  const [orders, setOrders] = useState(INITIAL_ORDERS_LIST)
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedOrderId, setSelectedOrderId] = useState(INITIAL_ORDERS_LIST[0].id)
  const [currentPage, setCurrentPage] = useState(1)
  const [openMenuId, setOpenMenuId] = useState(null)

  const pageSize = 7

  // Compute dynamic KPI adjustments when user marks orders complete/cancelled
  const kpiStats = useMemo(() => {
    const completedDelta =
      orders.filter((o) => o.status === 'Completed').length -
      INITIAL_ORDERS_LIST.filter((o) => o.status === 'Completed').length
    const pendingDelta =
      orders.filter((o) => o.status === 'Pending' || o.status === 'Preparing').length -
      INITIAL_ORDERS_LIST.filter((o) => o.status === 'Pending' || o.status === 'Preparing').length
    const cancelledDelta =
      orders.filter((o) => o.status === 'Cancelled').length -
      INITIAL_ORDERS_LIST.filter((o) => o.status === 'Cancelled').length

    return {
      total: ORDER_SUMMARY_BASE.total,
      completed: ORDER_SUMMARY_BASE.completed + completedDelta,
      pending: Math.max(0, ORDER_SUMMARY_BASE.pending + pendingDelta),
      cancelled: Math.max(0, ORDER_SUMMARY_BASE.cancelled + cancelledDelta),
    }
  }, [orders])

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return orders.filter((order) => {
      const matchesStatus = statusFilter === 'All' || order.status === statusFilter
      const matchesQuery =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q) ||
        order.status.toLowerCase().includes(q) ||
        order.items.some((it) => it.name.toLowerCase().includes(q))
      return matchesStatus && matchesQuery
    })
  }, [orders, statusFilter, searchQuery])

  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredOrders.slice(start, start + pageSize)
  }, [filteredOrders, currentPage])

  const selectedOrder =
    orders.find((o) => o.id === selectedOrderId) ?? filteredOrders[0] ?? orders[0]

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    )
    setOpenMenuId(null)
    onNotify?.(`Order ${orderId} marked as ${newStatus}.`)
  }

  const kpiCards = [
    {
      id: 'total',
      title: 'Total Orders',
      value: kpiStats.total,
      change: '+12%',
      up: true,
      icon: ShoppingCart,
      iconBg: 'bg-[#126825]',
      sparkColor: '#268337',
      points: [16, 22, 19, 28, 26, 35, 42, 48],
    },
    {
      id: 'completed',
      title: 'Completed Orders',
      value: kpiStats.completed,
      change: '+15%',
      up: true,
      icon: Check,
      iconBg: 'bg-[#0f5b21]',
      sparkColor: '#228035',
      points: [18, 20, 25, 24, 32, 36, 44, 49],
    },
    {
      id: 'pending',
      title: 'Pending Orders',
      value: kpiStats.pending,
      change: '-8%',
      up: false,
      icon: Clock,
      iconBg: 'bg-[#0d501d]',
      sparkColor: '#248136',
      points: [14, 17, 15, 23, 27, 25, 34, 40],
    },
    {
      id: 'cancelled',
      title: 'Cancelled Orders',
      value: kpiStats.cancelled,
      change: '-6%',
      up: false,
      icon: X,
      iconBg: 'bg-[#0b4719]',
      sparkColor: '#e05252',
      points: [18, 16, 22, 19, 24, 21, 31, 38],
    },
  ]

  return (
    <div className="mx-auto w-full max-w-[1440px] flex-1 space-y-4 px-4 pt-2 pb-6 sm:px-6 lg:px-7">
      {/* Top KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.id}
              className="kpi-card relative flex min-h-[102px] items-start overflow-hidden px-4 pt-4 pb-3"
            >
              <div
                className={`mr-3.5 mt-1 flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full text-white shadow-[0_8px_16px_-8px_rgba(13,77,30,0.6)] ${card.iconBg}`}
              >
                <Icon className="h-[22px] w-[22px]" strokeWidth={2.5} />
              </div>

              <div className="relative z-10 min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-[#1f2937]">{card.title}</p>
                <p className="mt-0.5 truncate text-[24px] leading-tight font-extrabold tracking-tight text-[#111827]">
                  {card.value}
                </p>
                <div
                  className={`mt-1 inline-flex items-center gap-0.5 text-[12px] font-semibold ${
                    card.up ? 'text-[#16742b]' : 'text-[#c62828]'
                  }`}
                >
                  {card.up ? (
                    <ArrowUp className="h-3.5 w-3.5" strokeWidth={2.5} />
                  ) : (
                    <ArrowDown className="h-3.5 w-3.5" strokeWidth={2.5} />
                  )}
                  <span>{card.change}</span>
                </div>
              </div>

              <div className="pointer-events-none absolute right-0 bottom-0 left-20 flex justify-end">
                <Sparkline id={card.id} points={card.points} stroke={card.sparkColor} />
              </div>
            </div>
          )
        })}
      </section>

      {/* Main Content: Orders Table + Order Details Side Panel */}
      <section className="flex flex-col gap-4 xl:flex-row xl:items-start">
        {/* LEFT: Orders List Card */}
        <div className="dashboard-card flex min-w-0 flex-1 flex-col p-4 sm:p-5">
          {/* Header & Status Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0f5a23] text-white">
                <ClipboardList className="h-5 w-5" strokeWidth={2.2} />
              </div>
              <div>
                <h2 className="text-[17px] leading-tight font-extrabold tracking-tight text-[#111827]">
                  Orders
                </h2>
                <p className="text-[11.5px] font-medium text-[#4b5563]">
                  Manage and track all orders
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('All')
                  setCurrentPage(1)
                }}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition ${
                  statusFilter === 'All'
                    ? 'bg-[#d8f1dc] text-[#0f5a23]'
                    : 'bg-[#f4f7f5] text-[#374151] hover:bg-[#e6efe8]'
                }`}
              >
                <span>All ({kpiStats.total})</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {ORDER_STATUSES.map((status) => {
                const isActive = statusFilter === status
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => {
                      setStatusFilter(status)
                      setCurrentPage(1)
                    }}
                    className={`rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition ${
                      isActive
                        ? 'bg-[#0f5a23] text-white'
                        : 'bg-[#f4f7f5] text-[#374151] hover:bg-[#e6efe8]'
                    }`}
                  >
                    {status}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Orders Table */}
          <div className="mt-4 overflow-x-auto">
            <table className="w-full table-auto border-collapse text-left">
              <thead>
                <tr className="border-b border-[#edf2ee] text-[11px] font-bold text-[#1f2937]">
                  <th className="py-2.5 pr-1.5">#</th>
                  <th className="py-2.5 pr-1.5">Order ID</th>
                  <th className="py-2.5 pr-1.5">Customer</th>
                  <th className="py-2.5 pr-1.5">Items</th>
                  <th className="py-2.5 pr-1.5">Amount</th>
                  <th className="py-2.5 pr-1.5">Status</th>
                  <th className="py-2.5 pr-1.5">Time</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eff3f0]">
                {paginatedOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-10 text-center text-[13px] font-medium text-[#6b7280]"
                    >
                      No orders match your filter.
                    </td>
                  </tr>
                ) : (
                  paginatedOrders.map((order, idx) => {
                    const isSelected = selectedOrder?.id === order.id
                    return (
                      <tr
                        key={order.id}
                        onClick={() => setSelectedOrderId(order.id)}
                        className={`h-[48px] cursor-pointer transition ${
                          isSelected ? 'bg-[#edf7ef]/70' : 'hover:bg-[#f7faf8]'
                        }`}
                      >
                        <td className="py-1.5 pr-1.5 text-[11.5px] font-medium text-[#4b5563]">
                          {(currentPage - 1) * pageSize + idx + 1}
                        </td>
                        <td className="py-1.5 pr-1.5 text-[11.5px] font-semibold whitespace-nowrap text-[#111827]">
                          {order.id}
                        </td>
                        <td className="py-1.5 pr-1.5 text-[11.5px] font-medium whitespace-nowrap text-[#1f2937]">
                          {order.customer}
                        </td>
                        <td className="py-1.5 pr-1.5 whitespace-nowrap">
                          {(() => {
                            const MAX_THUMBS = 2
                            const visibleItems = order.items.slice(0, MAX_THUMBS)
                            const remaining = Math.max(
                              order.items.length - MAX_THUMBS,
                              order.extraCount ?? 0
                            )
                            return (
                              <div className="flex h-7 items-center gap-1 overflow-hidden">
                                {visibleItems.map((item) => (
                                  <img
                                    key={item.name}
                                    src={item.image}
                                    alt={item.name}
                                    className="h-7 w-7 shrink-0 rounded-md border border-[#edf2ee] bg-white object-contain p-0.5"
                                  />
                                ))}
                                {remaining > 0 && (
                                  <span className="shrink-0 whitespace-nowrap text-[10.5px] font-semibold text-[#4b5563]">
                                    +{remaining} more
                                  </span>
                                )}
                              </div>
                            )
                          })()}
                        </td>
                        <td className="py-1.5 pr-1.5 text-[11.5px] font-semibold whitespace-nowrap text-[#111827]">
                          {formatPKR(order.amount)}
                        </td>
                        <td className="py-1.5 pr-1.5 whitespace-nowrap">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="py-1.5 pr-1.5 text-[11.5px] font-medium whitespace-nowrap text-[#374151]">
                          {order.time}
                        </td>
                        <td
                          className="relative py-1.5 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedOrderId(order.id)}
                              className="rounded-lg border border-[#e3eae5] bg-white px-2 py-1 text-[11px] font-semibold text-[#111827] transition hover:bg-[#f2f7f3]"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setOpenMenuId((prev) => (prev === order.id ? null : order.id))
                              }
                              className="flex h-6 w-6 items-center justify-center rounded-lg border border-[#e3eae5] bg-white text-[#4b5563] transition hover:bg-[#f2f7f3]"
                              aria-label="More actions"
                            >
                              <MoreVertical className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {openMenuId === order.id && (
                            <div className="absolute right-0 z-20 mt-1 w-40 rounded-xl border border-[#e6ede8] bg-white p-1 text-left shadow-lg">
                              {ORDER_STATUSES.map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => updateOrderStatus(order.id, st)}
                                  className="block w-full rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[#1f2937] hover:bg-[#edf7ef] hover:text-[#0f5a23]"
                                >
                                  Set {st}
                                </button>
                              ))}
                            </div>
                          )}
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
              Showing {filteredOrders.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to{' '}
              {Math.min(currentPage * pageSize, filteredOrders.length)} of{' '}
              {statusFilter === 'All' && !searchQuery ? kpiStats.total : filteredOrders.length}{' '}
              orders
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#e3eae5] bg-white text-[#374151] transition hover:bg-[#f2f7f3]"
                aria-label="Previous page"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              {[1, 2, 3].map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page <= 2 ? page : 1)}
                  className={`flex h-7 w-7 items-center justify-center rounded-lg text-[12px] font-semibold transition ${
                    currentPage === page
                      ? 'bg-[#0f5a23] text-white'
                      : 'border border-[#e3eae5] bg-white text-[#374151] hover:bg-[#f2f7f3]'
                  }`}
                >
                  {page}
                </button>
              ))}
              <span className="px-1 text-[12px] text-[#6b7280]">...</span>
              <button
                type="button"
                onClick={() => onNotify?.('Showing sample orders for demo pagination.')}
                className="flex h-7 min-w-[28px] items-center justify-center rounded-lg border border-[#e3eae5] bg-white px-1.5 text-[12px] font-semibold text-[#374151] hover:bg-[#f2f7f3]"
              >
                89
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => (p === 1 && filteredOrders.length > pageSize ? 2 : 1))}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#e3eae5] bg-white text-[#374151] transition hover:bg-[#f2f7f3]"
                aria-label="Next page"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Order Details Panel */}
        {selectedOrder && (
          <aside className="dashboard-card flex h-[540px] w-full shrink-0 flex-col overflow-hidden p-4 sm:p-5 xl:sticky xl:top-2 xl:h-[526px] xl:w-[330px] 2xl:w-[348px]">
            {/* Fixed Top Header & Meta */}
            <div className="shrink-0">
              <div className="flex items-center gap-2 border-b border-[#edf2ee] pb-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0f5a23] text-white">
                  <Info className="h-3.5 w-3.5" strokeWidth={2.5} />
                </div>
                <h2 className="text-[16px] font-bold tracking-tight text-[#111827]">
                  Order Details
                </h2>
              </div>

              {/* Order ID & Status */}
              <div className="mt-3.5 flex items-center justify-between gap-2">
                <span className="text-[19px] font-extrabold tracking-tight text-[#111827]">
                  {selectedOrder.id}
                </span>
                <StatusBadge status={selectedOrder.status} />
              </div>

              {/* Meta Info */}
              <div className="mt-2.5 space-y-1.5 text-[12px] font-medium text-[#374151]">
                <div className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-[#4b5563]" />
                  <span>{selectedOrder.dateLabel}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="h-3.5 w-3.5 text-[#4b5563]" />
                  <span>{selectedOrder.customer}</span>
                </div>
              </div>
            </div>

            {/* Internally Scrollable Itemized Products (Hidden Scrollbar) */}
            <div className="scrollbar-hidden mt-3.5 min-h-0 flex-1 divide-y divide-[#eff3f0] overflow-y-auto border-y border-[#eff3f0]">
              {selectedOrder.items.map((item) => (
                <div key={item.name} className="flex items-center gap-2.5 py-2.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#edf2ee] bg-white p-0.5">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold text-[#111827]">
                      {item.name}
                    </p>
                  </div>
                  <span className="shrink-0 text-[12px] font-medium text-[#4b5563]">
                    × {item.qty}
                  </span>
                  <span className="min-w-[60px] shrink-0 text-right text-[12.5px] font-bold text-[#111827]">
                    {formatPKR(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            {/* Fixed Bottom Totals & Action Buttons */}
            <div className="shrink-0">
              {/* Price Breakdown */}
              <div className="mt-3.5 space-y-2 text-[12.5px]">
                <div className="flex items-center justify-between text-[#1f2937]">
                  <span className="font-medium">Subtotal</span>
                  <span className="font-bold text-[#111827]">
                    {formatPKRDecimal(selectedOrder.subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#1f2937]">
                  <span className="font-medium">Discount</span>
                  <span className="font-bold text-[#111827]">
                    {formatPKRDecimal(selectedOrder.discount)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#1f2937]">
                  <span className="font-medium">Tax (15%)</span>
                  <span className="font-bold text-[#111827]">
                    {formatPKRDecimal(selectedOrder.tax)}
                  </span>
                </div>
              </div>

              {/* Total Amount Highlight */}
              <div className="mt-3 flex items-center justify-between rounded-xl bg-[#d9f0dd] px-3.5 py-2.5">
                <span className="text-[14px] font-bold text-[#0c3f19]">Total Amount</span>
                <span className="text-[17px] font-extrabold tracking-tight text-[#0c3f19]">
                  {formatPKRDecimal(selectedOrder.totalAmount)}
                </span>
              </div>

              {/* Quick Action Tiles */}
              <div className="mt-3 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => onNotify?.(`Printing kitchen ticket for ${selectedOrder.id}...`)}
                  className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#e3eae5] bg-white py-2 text-[11.5px] font-semibold text-[#111827] transition hover:bg-[#f4f8f5]"
                >
                  <Printer className="h-4 w-4 text-[#0f5a23]" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNotify?.(`Receipt ready for ${selectedOrder.id}.`)}
                  className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#e3eae5] bg-white py-2 text-[11.5px] font-semibold text-[#111827] transition hover:bg-[#f4f8f5]"
                >
                  <ReceiptText className="h-4 w-4 text-[#0f5a23]" />
                  <span>Receipt</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateOrderStatus(selectedOrder.id, 'Cancelled')}
                  className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#e3eae5] bg-white py-2 text-[11.5px] font-semibold text-[#111827] transition hover:bg-[#fef2f2] hover:text-[#c62828]"
                >
                  <RotateCcw className="h-4 w-4 text-[#0f5a23]" />
                  <span>Refund</span>
                </button>
              </div>

              {/* Mark as Completed */}
              <button
                type="button"
                onClick={() => updateOrderStatus(selectedOrder.id, 'Completed')}
                disabled={selectedOrder.status === 'Completed'}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0f5a23] py-2.5 text-[13.5px] font-bold text-white shadow-[0_8px_18px_-8px_rgba(13,77,30,0.65)] transition hover:bg-[#166e29] disabled:cursor-not-allowed disabled:opacity-65"
              >
                <CheckCircle2 className="h-4 w-4" strokeWidth={2.4} />
                <span>
                  {selectedOrder.status === 'Completed' ? 'Completed' : 'Mark as Completed'}
                </span>
              </button>
            </div>
          </aside>
        )}
      </section>
    </div>
  )
}
