import React, { useMemo, useState } from 'react'
import {
  Box,
  Download,
  Plus,
  Leaf,
  AlertTriangle,
  ArrowUp,
  LayoutGrid,
  CupSoda,
  Truck,
  Eye,
  Pencil,
  Trash2,
  Clock,
  ArrowRight,
  ArrowLeft,
  X,
} from 'lucide-react'
import {
  INITIAL_INVENTORY_ITEMS,
  INVENTORY_SUPPLIERS,
  LOW_STOCK_ALERTS,
  RECENT_ACTIVITY,
  INVENTORY_TOTALS_BASE,
  CATEGORY_BADGE_STYLES,
} from '../data/inventoryData'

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
        <linearGradient id={`inv-spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#inv-spark-${id})`} />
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

export default function InventoryPage({ searchQuery = '', onNotify }) {
  const [items, setItems] = useState(INITIAL_INVENTORY_ITEMS)
  const [activeTab, setActiveTab] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [modal, setModal] = useState(null)
  const [formState, setFormState] = useState({
    name: '',
    category: 'Soda',
    type: 'product',
    stock: 25,
    unit: 'Cup',
  })

  const pageSize = 8

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return items.filter((item) => {
      const matchesTab =
        activeTab === 'all' ||
        (activeTab === 'products' && item.type === 'product') ||
        (activeTab === 'ingredients' && item.type === 'ingredient')
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q)
      return matchesTab && matchesQuery
    })
  }, [items, activeTab, searchQuery])

  const filteredSuppliers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return INVENTORY_SUPPLIERS
    return INVENTORY_SUPPLIERS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    )
  }, [searchQuery])

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredItems.slice(start, start + pageSize)
  }, [filteredItems, currentPage])

  const addedDelta = items.length - INITIAL_INVENTORY_ITEMS.length
  const totalProductsDisplay = INVENTORY_TOTALS_BASE.totalProducts + addedDelta
  const lowStockDisplay =
    INVENTORY_TOTALS_BASE.lowStock +
    (items.filter((i) => i.status === 'Low Stock').length -
      INITIAL_INVENTORY_ITEMS.filter((i) => i.status === 'Low Stock').length)

  const handleExportStock = () => {
    const lines = [
      ['Fresh Sips POS — Inventory Stock Report'],
      [],
      ['Name', 'Category', 'Stock', 'Unit', 'Status', 'Supplier'],
      ...items.map((i) => [i.name, i.category, i.stock, i.unit, i.status, i.supplier]),
    ]
    const csv = lines.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'fresh-sips-inventory-stock.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    onNotify?.('Inventory stock exported as CSV.')
  }

  const openAddModal = () => {
    setFormState({ name: '', category: 'Soda', type: 'product', stock: 25, unit: 'Cup' })
    setModal({ type: 'add' })
  }

  const openEditModal = (item) => {
    setFormState({
      id: item.id,
      name: item.name,
      category: item.category,
      type: item.type,
      stock: item.stock,
      unit: item.unit,
    })
    setModal({ type: 'edit', item })
  }

  const handleSaveItem = (e) => {
    e.preventDefault()
    const stockNum = Math.max(0, Number(formState.stock) || 0)
    const status = stockNum <= 15 ? 'Low Stock' : 'In Stock'

    if (modal?.type === 'add') {
      const newItem = {
        id: `inv-${Date.now()}`,
        name: formState.name.trim() || 'New Item',
        category: formState.category,
        type: formState.type,
        stock: stockNum,
        minStock: 15,
        unit: formState.unit,
        status,
        image:
          formState.category === 'Juice'
            ? '/images/fresh-juice.jpg'
            : formState.category === 'Ice Cream'
              ? '/images/ice-cream.jpg'
              : formState.category === 'Milkshake'
                ? '/images/chocolate-shake.jpg'
                : '/images/blue-soda.jpg',
        supplier: 'Fresh Sips Warehouse',
        lastUpdated: 'Just now',
      }
      setItems((prev) => [newItem, ...prev])
      onNotify?.(`Added "${newItem.name}" to inventory.`)
    } else if (modal?.type === 'edit') {
      setItems((prev) =>
        prev.map((it) =>
          it.id === formState.id
            ? {
                ...it,
                name: formState.name.trim() || it.name,
                category: formState.category,
                type: formState.type,
                stock: stockNum,
                unit: formState.unit,
                status,
                lastUpdated: 'Just now',
              }
            : it
        )
      )
      onNotify?.(`Updated "${formState.name}".`)
    }
    setModal(null)
  }

  const handleDeleteItem = (item) => {
    setItems((prev) => prev.filter((it) => it.id !== item.id))
    onNotify?.(`Removed "${item.name}" from inventory.`)
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] flex-1 space-y-4 px-4 pt-2 pb-6 sm:px-6 lg:px-7">
      {/* Page Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#137429] text-white shadow-sm">
            <Box className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="text-[22px] leading-tight font-extrabold tracking-tight text-[#111827]">
              Inventory
            </h1>
            <p className="text-[12px] font-medium text-[#4b5563]">
              Manage your products, ingredients and stock
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportStock}
            className="inline-flex items-center gap-2 rounded-xl border border-[#dfe6e1] bg-white px-4 py-2 text-[13px] font-semibold text-[#111827] shadow-sm transition hover:bg-[#f4f8f5]"
          >
            <Download className="h-4 w-4 text-[#111827]" strokeWidth={2.2} />
            <span>Export Stock</span>
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d4d1e] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(13,77,30,0.65)] transition hover:bg-[#14652a]"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            <span>Add Item</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total Products */}
        <div className="kpi-card relative flex min-h-[100px] items-start overflow-hidden px-4 pt-3.5 pb-3">
          <div className="mr-3 mt-1 flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-xl bg-white p-0.5">
            <img
              src="/images/strawberry-soda.jpg"
              alt="Total products"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="relative z-10 min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-medium text-[#1f2937]">Total Products</p>
            <p className="mt-0.5 text-[23px] leading-tight font-extrabold text-[#111827]">
              {totalProductsDisplay}
            </p>
            <div className="mt-1 inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-[#16742b]">
              <ArrowUp className="h-3 w-3" strokeWidth={2.5} />
              <span>+5%</span>
            </div>
          </div>
          <div className="pointer-events-none absolute right-0 bottom-0 left-20 flex justify-end">
            <Sparkline id="products" points={[16, 22, 20, 28, 25, 36, 40, 48]} stroke="#268337" />
          </div>
        </div>

        {/* Low Stock Items */}
        <div className="kpi-card relative flex min-h-[100px] items-start overflow-hidden px-4 pt-3.5 pb-3">
          <div className="mr-3 mt-1 flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full bg-[#f5b63b] text-[#2b1f07] shadow-sm">
            <Box className="h-6 w-6" strokeWidth={2.2} />
          </div>
          <div className="relative z-10 min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-medium text-[#1f2937]">Low Stock Items</p>
            <p className="mt-0.5 text-[23px] leading-tight font-extrabold text-[#111827]">
              {lowStockDisplay}
            </p>
            <div className="mt-1 inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-[#c62828]">
              <ArrowUp className="h-3 w-3" strokeWidth={2.5} />
              <span>+2%</span>
            </div>
          </div>
          <div className="pointer-events-none absolute right-0 bottom-0 left-20 flex justify-end">
            <Sparkline id="lowstock" points={[14, 19, 17, 25, 22, 32, 30, 42]} stroke="#e05252" />
          </div>
        </div>

        {/* Total Ingredients */}
        <div className="kpi-card relative flex min-h-[100px] items-start overflow-hidden px-4 pt-3.5 pb-3">
          <div className="mr-3 mt-1 flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full bg-[#0f6a25] text-white shadow-sm">
            <Leaf className="h-6 w-6 fill-[#a6e676] text-[#a6e676]" />
          </div>
          <div className="relative z-10 min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-medium text-[#1f2937]">Total Ingredients</p>
            <p className="mt-0.5 text-[23px] leading-tight font-extrabold text-[#111827]">
              {INVENTORY_TOTALS_BASE.totalIngredients}
            </p>
            <div className="mt-1 inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-[#16742b]">
              <ArrowUp className="h-3 w-3" strokeWidth={2.5} />
              <span>+8%</span>
            </div>
          </div>
          <div className="pointer-events-none absolute right-0 bottom-0 left-20 flex justify-end">
            <Sparkline id="ingredients" points={[15, 20, 23, 27, 25, 34, 41, 46]} stroke="#228035" />
          </div>
        </div>

        {/* Expiring Soon */}
        <div className="kpi-card relative flex min-h-[100px] items-start overflow-hidden px-4 pt-3.5 pb-3">
          <div className="mr-3 mt-1 flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full bg-[#fff3e0] text-[#f57c00]">
            <AlertTriangle className="h-7 w-7 fill-[#f57c00] text-white" />
          </div>
          <div className="relative z-10 min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-medium text-[#1f2937]">Expiring Soon</p>
            <p className="mt-0.5 text-[23px] leading-tight font-extrabold text-[#111827]">
              {INVENTORY_TOTALS_BASE.expiringSoon}
            </p>
            <div className="mt-1 inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-[#d97706]">
              <ArrowUp className="h-3 w-3" strokeWidth={2.5} />
              <span>+1%</span>
            </div>
          </div>
          <div className="pointer-events-none absolute right-0 bottom-0 left-20 flex justify-end">
            <Sparkline id="expiring" points={[12, 16, 14, 20, 24, 28, 34, 40]} stroke="#f59e0b" />
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="flex flex-col gap-4 xl:flex-row xl:items-start">
        {/* LEFT: Inventory Table Card */}
        <div className="dashboard-card flex min-w-0 flex-1 flex-col p-4 sm:p-5">
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: `All Items (${INVENTORY_TOTALS_BASE.allCount + addedDelta})`, icon: LayoutGrid },
              { id: 'products', label: `Products (${INVENTORY_TOTALS_BASE.productCount})`, icon: CupSoda },
              { id: 'ingredients', label: `Ingredients (${INVENTORY_TOTALS_BASE.ingredientCount})`, icon: Leaf },
              { id: 'suppliers', label: 'Suppliers', icon: Truck },
            ].map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id)
                    setCurrentPage(1)
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[12px] font-semibold transition ${
                    isActive
                      ? 'border-[#126825] bg-[#126825] text-white shadow-sm'
                      : 'border-[#e4ebe6] bg-white text-[#1f2937] hover:bg-[#f4f8f5]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${isActive ? 'text-white' : 'text-[#136e27]'}`}
                    strokeWidth={2.2}
                  />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>

          {/* Table */}
          {activeTab === 'suppliers' ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full table-auto border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#edf2ee] text-[11.5px] font-bold text-[#1f2937]">
                    <th className="py-2.5 pr-2">#</th>
                    <th className="py-2.5 pr-2">Supplier Name</th>
                    <th className="py-2.5 pr-2">Contact</th>
                    <th className="py-2.5 pr-2">Category</th>
                    <th className="py-2.5 pr-2">Items</th>
                    <th className="py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eff3f0]">
                  {filteredSuppliers.map((sup, idx) => (
                    <tr key={sup.id} className="hover:bg-[#f7faf8]">
                      <td className="py-3 pr-2 text-[12px] text-[#4b5563]">{idx + 1}</td>
                      <td className="py-3 pr-2 text-[12.5px] font-semibold text-[#111827]">
                        {sup.name}
                      </td>
                      <td className="py-3 pr-2 text-[12px] text-[#374151]">{sup.contact}</td>
                      <td className="py-3 pr-2 text-[12px] text-[#374151]">{sup.category}</td>
                      <td className="py-3 pr-2 text-[12px] font-semibold text-[#111827]">
                        {sup.itemsSupplied}
                      </td>
                      <td className="py-3 text-right">
                        <span className="inline-flex rounded-full bg-[#ddf3e1] px-2.5 py-0.5 text-[11px] font-semibold text-[#156d29]">
                          {sup.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full table-auto border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#edf2ee] text-[11px] font-bold text-[#1f2937]">
                    <th className="py-2.5 pr-1.5">#</th>
                    <th className="py-2.5 pr-1.5">Image</th>
                    <th className="py-2.5 pr-1.5">Name</th>
                    <th className="py-2.5 pr-1.5">Category</th>
                    <th className="py-2.5 pr-1.5">Stock</th>
                    <th className="py-2.5 pr-1.5">Unit</th>
                    <th className="py-2.5 pr-1.5">Status</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eff3f0]">
                  {paginatedItems.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="py-10 text-center text-[13px] font-medium text-[#6b7280]"
                      >
                        No inventory items match your search.
                      </td>
                    </tr>
                  ) : (
                    paginatedItems.map((item, idx) => {
                      const catStyle =
                        CATEGORY_BADGE_STYLES[item.category] ?? 'bg-[#f1f5f9] text-[#334155]'
                      const isLow = item.status === 'Low Stock'
                      return (
                        <tr key={item.id} className="h-[48px] transition hover:bg-[#f7faf8]">
                          <td className="py-1.5 pr-1.5 text-[11.5px] font-medium text-[#4b5563]">
                            {(currentPage - 1) * pageSize + idx + 1}
                          </td>
                          <td className="py-1.5 pr-1.5">
                            <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg border border-[#edf2ee] bg-white p-0.5">
                              <img
                                src={item.image}
                                alt={item.name}
                                style={item.imgFilter ? { filter: item.imgFilter } : undefined}
                                className="h-full w-full object-contain"
                              />
                            </div>
                          </td>
                          <td className="py-1.5 pr-1.5 text-[12px] font-semibold whitespace-nowrap text-[#111827]">
                            {item.name}
                          </td>
                          <td className="py-1.5 pr-1.5 whitespace-nowrap">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${catStyle}`}
                            >
                              {item.category}
                            </span>
                          </td>
                          <td className="py-1.5 pr-1.5 text-[12px] font-semibold text-[#111827]">
                            {item.stock}
                          </td>
                          <td className="py-1.5 pr-1.5 text-[11.5px] font-medium text-[#374151]">
                            {item.unit}
                          </td>
                          <td className="py-1.5 pr-1.5 whitespace-nowrap">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                                isLow
                                  ? 'bg-[#fff0dc] text-[#b86e0c]'
                                  : 'bg-[#ddf3e1] text-[#156d29]'
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="py-1.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setModal({ type: 'view', item })}
                                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#e5ebe7] bg-white text-[#1f2937] transition hover:bg-[#f2f7f3]"
                                aria-label="View item"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal(item)}
                                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#e5ebe7] bg-white text-[#1f2937] transition hover:bg-[#f2f7f3]"
                                aria-label="Edit item"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteItem(item)}
                                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#f8dcdc] bg-[#fff6f6] text-[#d32f2f] transition hover:bg-[#fde8e8]"
                                aria-label="Delete item"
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
          )}

          {/* Pagination Footer */}
          {activeTab !== 'suppliers' && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf2ee] pt-3">
              <p className="text-[12px] font-medium text-[#4b5563]">
                Showing {filteredItems.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to{' '}
                {Math.min(currentPage * pageSize, filteredItems.length)} of{' '}
                {activeTab === 'all' && !searchQuery
                  ? INVENTORY_TOTALS_BASE.allCount + addedDelta
                  : filteredItems.length}{' '}
                items
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#e3eae5] bg-white text-[#374151] hover:bg-[#f2f7f3]"
                  aria-label="Previous page"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                {[1, 2, 3].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setCurrentPage(p <= 2 && filteredItems.length > pageSize ? p : 1)}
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
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((p) => (p === 1 && filteredItems.length > pageSize ? 2 : 1))
                  }
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#e3eae5] bg-white text-[#374151] hover:bg-[#f2f7f3]"
                  aria-label="Next page"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Low Stock Alert + Recent Activity */}
        <aside className="flex w-full shrink-0 flex-col gap-4 xl:w-[300px] 2xl:w-[320px]">
          {/* Low Stock Alert Card */}
          <div className="dashboard-card p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-[18px] w-[18px] fill-[#f57c00] text-white" />
                <h2 className="text-[15px] font-bold text-[#111827]">Low Stock Alert</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('all')}
                className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#1f2937] hover:text-[#16742b]"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-3 divide-y divide-[#eff3f0]">
              {LOW_STOCK_ALERTS.map((alert) => {
                const matchItem = items.find((i) => i.id === alert.id)
                return (
                  <div
                    key={alert.id}
                    onClick={() => matchItem && openEditModal(matchItem)}
                    className="flex cursor-pointer items-center gap-2.5 py-2.5 transition hover:bg-[#fafcfa]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#edf2ee] bg-white p-0.5">
                      <img
                        src={alert.image}
                        alt={alert.name}
                        style={alert.imgFilter ? { filter: alert.imgFilter } : undefined}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold text-[#111827]">
                        {alert.name}
                      </p>
                      <p className="text-[11px] font-semibold text-[#c62828]">{alert.note}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#fde9e9] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#c62828]">
                      Low Stock
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Recent Activity Card */}
          <div className="dashboard-card p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Clock className="h-[18px] w-[18px] text-[#156d29]" strokeWidth={2.2} />
                <h2 className="text-[15px] font-bold text-[#111827]">Recent Activity</h2>
              </div>
              <button
                type="button"
                onClick={() => onNotify?.('Showing latest inventory activity.')}
                className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#1f2937] hover:text-[#16742b]"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-3 divide-y divide-[#eff3f0]">
              {RECENT_ACTIVITY.map((act) => (
                <div key={act.id} className="flex items-start gap-2.5 py-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#edf2ee] bg-white p-0.5">
                    <img src={act.image} alt="" className="h-full w-full object-contain" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#22a043]" />
                      <p className="truncate text-[12px] font-semibold text-[#111827]">
                        {act.title}
                      </p>
                    </div>
                    {act.detail && (
                      <p className="pl-3.5 text-[11px] font-medium text-[#374151]">
                        {act.detail}
                      </p>
                    )}
                    <p className="pl-3.5 text-[10.5px] text-[#6b7280]">{act.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </section>

      {/* Add / Edit / View Modal */}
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
                  ? 'Add Inventory Item'
                  : modal.type === 'edit'
                    ? 'Edit / Restock Item'
                    : modal.item.name}
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-lg p-1 text-[#6b7280] hover:bg-[#f3f6f4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {modal.type === 'view' ? (
              <div className="mt-4 space-y-3 text-[13px]">
                <div className="flex items-center gap-3">
                  <img
                    src={modal.item.image}
                    alt={modal.item.name}
                    style={modal.item.imgFilter ? { filter: modal.item.imgFilter } : undefined}
                    className="h-16 w-16 rounded-xl border border-[#edf2ee] object-contain p-1"
                  />
                  <div>
                    <p className="text-[15px] font-bold text-[#111827]">{modal.item.name}</p>
                    <p className="text-[12px] text-[#6b7280]">{modal.item.category}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#f7faf8] p-3">
                  <div>
                    <p className="text-[11px] text-[#6b7280]">Current Stock</p>
                    <p className="font-bold text-[#111827]">
                      {modal.item.stock} {modal.item.unit}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#6b7280]">Status</p>
                    <p className="font-bold text-[#156d29]">{modal.item.status}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#6b7280]">Supplier</p>
                    <p className="font-semibold text-[#111827]">{modal.item.supplier}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#6b7280]">Last Updated</p>
                    <p className="font-semibold text-[#111827]">{modal.item.lastUpdated}</p>
                  </div>
                </div>
              </div>
            ) : (
              <form className="mt-4 space-y-3" onSubmit={handleSaveItem}>
                <label className="block text-[12px] font-medium text-[#374151]">
                  Item Name
                  <input
                    required
                    type="text"
                    value={formState.name}
                    onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                    placeholder="e.g. Mint Lemonade"
                    className="mt-1 w-full rounded-xl border border-[#dde5df] px-3 py-2 text-[13px] outline-none focus:border-[#1b7a2f]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-[12px] font-medium text-[#374151]">
                    Category
                    <select
                      value={formState.category}
                      onChange={(e) => setFormState((s) => ({ ...s, category: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#dde5df] px-3 py-2 text-[13px] outline-none focus:border-[#1b7a2f]"
                    >
                      {['Soda', 'Juice', 'Ice Cream', 'Milkshake', 'Fruits', 'Ingredient'].map(
                        (cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        )
                      )}
                    </select>
                  </label>

                  <label className="block text-[12px] font-medium text-[#374151]">
                    Type
                    <select
                      value={formState.type}
                      onChange={(e) => setFormState((s) => ({ ...s, type: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#dde5df] px-3 py-2 text-[13px] outline-none focus:border-[#1b7a2f]"
                    >
                      <option value="product">Product</option>
                      <option value="ingredient">Ingredient</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-[12px] font-medium text-[#374151]">
                    Stock Quantity
                    <input
                      required
                      type="number"
                      min="0"
                      value={formState.stock}
                      onChange={(e) => setFormState((s) => ({ ...s, stock: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#dde5df] px-3 py-2 text-[13px] outline-none focus:border-[#1b7a2f]"
                    />
                  </label>

                  <label className="block text-[12px] font-medium text-[#374151]">
                    Unit
                    <select
                      value={formState.unit}
                      onChange={(e) => setFormState((s) => ({ ...s, unit: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-[#dde5df] px-3 py-2 text-[13px] outline-none focus:border-[#1b7a2f]"
                    >
                      {['Cup', 'Cone', 'Tub', 'Kg', 'Liter', 'Bottle'].map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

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
                    {modal.type === 'add' ? 'Add Item' : 'Save Changes'}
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
