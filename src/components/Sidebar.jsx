import React from 'react'
import {
  Home,
  ShoppingCart,
  ClipboardList,
  Box,
  Users,
  BarChart3,
  User,
  Settings,
  X,
} from 'lucide-react'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'pos', label: 'POS', icon: ShoppingCart },
  { id: 'orders', label: 'Orders', icon: ClipboardList },
  { id: 'inventory', label: 'Inventory', icon: Box },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'staff', label: 'Staff', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({ activeNav = 'dashboard', onSelectNav, isOpen, onClose }) {
  return (
    <>
      {/* Mobile overlay backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar-gradient fixed inset-y-0 left-0 z-50 flex h-screen w-[212px] shrink-0 flex-col overflow-hidden text-white transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Close button on mobile */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 rounded-lg p-1.5 text-white/80 hover:bg-white/10 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Brand Header */}
        <div className="flex shrink-0 flex-col items-center px-4 pt-3 pb-2.5">
          <div className="relative h-14 w-14 overflow-hidden rounded-full">
            <img
              src="/images/logo-cup.jpg"
              alt="Fresh Sips cup logo"
              className="h-full w-full object-cover mix-blend-lighten"
            />
          </div>
          <h1 className="mt-1 text-[22px] leading-tight font-extrabold tracking-tight text-white">
            Fresh <span className="text-[#d9f3a3]">Sips</span>
          </h1>
          <p className="mt-0.5 text-[10.5px] font-medium tracking-wide text-white/80">
            Soda &amp; Ice Cream Shop
          </p>
        </div>

        {/* Navigation Links */}
        <nav className="shrink-0 space-y-0.5 px-2.5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = item.id === activeNav
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectNav(item.id)
                  onClose?.()
                }}
                className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-left text-[13.5px] font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-[#2c8a3b] text-white shadow-[0_6px_16px_-6px_rgba(0,0,0,0.35)]'
                    : 'text-white/90 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-transform duration-150 ${
                    isActive ? 'text-white' : 'text-white/90 group-hover:scale-105'
                  }`}
                  strokeWidth={isActive ? 2.2 : 1.9}
                />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Bottom Decorative Milkshake Card */}
        <div className="relative mt-auto flex min-h-0 flex-1 flex-col items-center justify-end px-3 pt-2 pb-3.5">
          <div className="flex min-h-0 w-full flex-1 items-end justify-center">
            <img
              src="/images/sidebar-shake.png"
              alt="Fresh Sips milkshake"
              className="max-h-[168px] h-full w-auto max-w-full object-contain object-bottom drop-shadow-[0_10px_18px_rgba(0,0,0,0.35)]"
            />
          </div>
          <p className="mt-1.5 shrink-0 text-[15.5px] leading-tight font-bold tracking-tight text-white">
            Fresh Sips
          </p>
          <p className="shrink-0 text-[11px] font-medium text-white/75">v1.0.1</p>
        </div>
      </aside>
    </>
  )
}
