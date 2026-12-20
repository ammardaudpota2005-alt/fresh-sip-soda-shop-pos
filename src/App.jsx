import React, { useMemo, useState } from 'react'
import { Download } from 'lucide-react'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import KpiCards from './components/KpiCards'
import SalesOverviewChart from './components/SalesOverviewChart'
import TopSellingItems from './components/TopSellingItems'
import QuickStatsCard from './components/QuickStatsCard'
import CategorySalesCard from './components/CategorySalesCard'
import RecentOrdersCard from './components/RecentOrdersCard'
import DashboardModal from './components/DashboardModal'
import PosPage from './components/PosPage'
import OrdersPage from './components/OrdersPage'
import InventoryPage from './components/InventoryPage'
import CustomersPage from './components/CustomersPage'
import ReportsPage from './components/ReportsPage'
import StaffPage from './components/StaffPage'
import SettingsPage from './components/SettingsPage'
import {
  BRANCHES,
  INITIAL_NOTIFICATIONS,
  getDashboardData,
} from './data/mockDashboardData'
import { exportDashboardCSV } from './utils/formatters'

function DashboardBarsIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="2" y="15" width="6" height="11" rx="2" fill="#1b7f30" />
      <rect x="11" y="9" width="6" height="17" rx="2" fill="#146b28" />
      <rect x="20" y="3" width="6" height="23" rx="2" fill="#0d4d1e" />
    </svg>
  )
}

export default function App() {
  const [activeNav, setActiveNav] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selectedBranchId, setSelectedBranchId] = useState('main')
  const [selectedRange, setSelectedRange] = useState('today')
  const [searchQuery, setSearchQuery] = useState('')
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS)
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState(null)

  const dashboard = useMemo(
    () => getDashboardData(selectedBranchId, selectedRange),
    [selectedBranchId, selectedRange]
  )

  const selectedBranch = useMemo(
    () => BRANCHES.find((b) => b.id === selectedBranchId) ?? BRANCHES[0],
    [selectedBranchId]
  )

  const showToast = (message) => {
    setToast(message)
    window.clearTimeout(window.__freshSipsToastTimer)
    window.__freshSipsToastTimer = window.setTimeout(() => setToast(null), 2600)
  }

  const handleSelectNav = (navId) => {
    setActiveNav(navId)
    setSearchQuery('')
  }

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
    showToast('All notifications marked as read.')
  }

  const handleExportReport = () => {
    exportDashboardCSV({
      branchName: selectedBranch.name,
      rangeLabel: dashboard.rangeLabel,
      kpis: dashboard.kpis,
      orders: dashboard.recentOrders,
    })
    showToast(`Exported report for ${selectedBranch.name} (${dashboard.rangeLabel}).`)
  }

  const filteredTopItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return dashboard.topSellingItems
    return dashboard.topSellingItems.filter(
      (item) =>
        item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
    )
  }, [dashboard.topSellingItems, searchQuery])

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return dashboard.recentOrders
    return dashboard.recentOrders.filter(
      (order) =>
        order.id.toLowerCase().includes(q) ||
        order.items.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q) ||
        order.status.toLowerCase().includes(q)
    )
  }, [dashboard.recentOrders, searchQuery])

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#f4f7f5]">
      {/* Left Navigation Sidebar */}
      <Sidebar
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="ambient-bg flex h-screen min-w-0 flex-1 flex-col overflow-y-auto">
        <Header
          branches={BRANCHES}
          selectedBranch={selectedBranch}
          onSelectBranch={(id) => {
            setSelectedBranchId(id)
            const nextBranch = BRANCHES.find((b) => b.id === id)
            if (nextBranch) {
              showToast(`Switched view to ${nextBranch.name}`)
            }
          }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder={
            activeNav === 'pos'
              ? 'Search products...'
              : activeNav === 'orders'
                ? 'Search orders...'
                : activeNav === 'inventory'
                  ? 'Search inventory...'
                  : activeNav === 'customers'
                    ? 'Search customers...'
                    : activeNav === 'reports'
                      ? 'Search reports...'
                      : activeNav === 'staff'
                        ? 'Search staff...'
                        : activeNav === 'settings'
                          ? 'Search settings...'
                          : 'Search anything...'
          }
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
          onMenuClick={() => setSidebarOpen(true)}
        />

        {activeNav === 'pos' ? (
          <PosPage
            searchQuery={searchQuery}
            branchName={selectedBranch.name}
            onNotify={showToast}
          />
        ) : activeNav === 'orders' ? (
          <OrdersPage searchQuery={searchQuery} onNotify={showToast} />
        ) : activeNav === 'inventory' ? (
          <InventoryPage searchQuery={searchQuery} onNotify={showToast} />
        ) : activeNav === 'customers' ? (
          <CustomersPage searchQuery={searchQuery} onNotify={showToast} />
        ) : activeNav === 'reports' ? (
          <ReportsPage searchQuery={searchQuery} onNotify={showToast} />
        ) : activeNav === 'staff' ? (
          <StaffPage searchQuery={searchQuery} onNotify={showToast} />
        ) : activeNav === 'settings' ? (
          <SettingsPage searchQuery={searchQuery} onNotify={showToast} />
        ) : (
        <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-4 px-4 pt-2 pb-6 sm:px-6 lg:px-7">
          {/* Page Title Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <DashboardBarsIcon />
              <div>
                <h1 className="text-[22px] leading-tight font-extrabold tracking-tight text-[#111827]">
                  Dashboard
                </h1>
                <p className="text-[12.5px] font-medium text-[#4b5563]">
                  Here&apos;s what&apos;s happening at your shop today
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportReport}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0d4d1e] px-4 py-2.5 text-[13px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(13,77,30,0.65)] transition hover:bg-[#14652a] active:scale-[0.99]"
            >
              <Download className="h-4 w-4" strokeWidth={2.2} />
              <span>Export Report</span>
            </button>
          </div>

          {/* KPI Summary Cards */}
          <KpiCards kpis={dashboard.kpis} />

          {/* Middle Section: Sales Overview + Top Selling Items */}
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="xl:col-span-8">
              <SalesOverviewChart
                data={dashboard.salesOverview}
                selectedRange={selectedRange}
                onSelectRange={setSelectedRange}
                onOpenCustomRange={() =>
                  setModal({
                    type: 'custom-range',
                    title: 'Select Custom Date Range',
                  })
                }
                yDomain={dashboard.yDomain}
                yTicks={dashboard.yTicks}
                defaultHighlight={dashboard.defaultHighlight}
              />
            </div>

            <div className="xl:col-span-4">
              <TopSellingItems
                items={filteredTopItems}
                onViewAll={() =>
                  setModal({
                    type: 'all-items',
                    title: `Top Selling Items — ${selectedBranch.name}`,
                    data: dashboard.topSellingItems,
                  })
                }
              />
            </div>
          </section>

          {/* Bottom Section: Quick Stats + Sales by Category + Recent Orders */}
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <QuickStatsCard
                stats={dashboard.quickStats}
                onViewAll={() =>
                  setModal({
                    type: 'quick-stats',
                    title: `Quick Stats — ${selectedBranch.name}`,
                    data: dashboard.quickStats,
                  })
                }
              />
            </div>

            <div className="lg:col-span-4">
              <CategorySalesCard
                categories={dashboard.categorySales}
                totalSales={dashboard.kpis.totalSales.value}
              />
            </div>

            <div className="lg:col-span-4">
              <RecentOrdersCard
                orders={filteredOrders}
                onSelectOrder={(order) =>
                  setModal({
                    type: 'order-detail',
                    title: 'Order Details',
                    data: order,
                  })
                }
                onViewAll={() =>
                  setModal({
                    type: 'all-orders',
                    title: `Recent Orders — ${selectedBranch.name}`,
                    data: dashboard.recentOrders,
                  })
                }
              />
            </div>
          </section>
        </main>
        )}
      </div>

      {/* Interactive Modal */}
      <DashboardModal
        modal={modal}
        onClose={() => setModal(null)}
        onApplyCustomRange={() => {
          setSelectedRange('custom')
          showToast('Applied custom date range filter.')
        }}
      />

      {/* Lightweight Toast Notification */}
      {toast && (
        <div className="fixed right-5 bottom-5 z-50 rounded-xl bg-[#0d4d1e] px-4 py-2.5 text-[13px] font-medium text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  )
}
