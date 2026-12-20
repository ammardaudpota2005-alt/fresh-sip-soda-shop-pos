import React, { useEffect, useRef, useState } from 'react'
import {
  MapPin,
  ChevronDown,
  Search,
  Bell,
  Menu,
  Check,
  X,
  LogOut,
  UserCircle,
  Settings,
} from 'lucide-react'

export default function Header({
  branches,
  selectedBranch,
  onSelectBranch,
  searchQuery,
  onSearchChange,
  searchPlaceholder = 'Search anything...',
  notifications,
  onMarkAllRead,
  onMenuClick,
}) {
  const [branchMenuOpen, setBranchMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const branchRef = useRef(null)
  const notifRef = useRef(null)
  const profileRef = useRef(null)

  const unreadCount = notifications.filter((n) => n.unread).length

  useEffect(() => {
    function handleOutsideClick(e) {
      if (branchRef.current && !branchRef.current.contains(e.target)) {
        setBranchMenuOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 px-4 pt-3.5 pb-2 sm:px-6 lg:px-7">
      {/* Left: Mobile Menu + Branch Selector */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onMenuClick}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e6ece7] bg-white text-[#1f2937] shadow-sm transition hover:bg-[#f2f7f3] lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative" ref={branchRef}>
          <button
            type="button"
            onClick={() => setBranchMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-full border border-[#e7ede8] bg-white px-4 py-2 text-[13.5px] font-medium text-[#111827] shadow-[0_2px_10px_-4px_rgba(10,66,26,0.12)] transition hover:border-[#cde0d1]"
          >
            <MapPin className="h-4 w-4 text-[#111827]" strokeWidth={2.2} />
            <span>{selectedBranch.name}</span>
            <ChevronDown
              className={`h-4 w-4 text-[#4b5563] transition-transform duration-150 ${
                branchMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {branchMenuOpen && (
            <div className="absolute left-0 z-30 mt-2 w-60 rounded-2xl border border-[#e7ede8] bg-white p-1.5 shadow-[0_14px_34px_-12px_rgba(10,66,26,0.2)]">
              <div className="px-3 py-1.5 text-[11px] font-semibold tracking-wider text-[#6b7280] uppercase">
                Select Branch
              </div>
              {branches.map((branch) => {
                const isSelected = branch.id === selectedBranch.id
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => {
                      onSelectBranch(branch.id)
                      setBranchMenuOpen(false)
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${
                      isSelected ? 'bg-[#edf7ef] text-[#0f5621]' : 'text-[#1f2937] hover:bg-[#f6f9f7]'
                    }`}
                  >
                    <div>
                      <p className="text-[13px] font-semibold">{branch.name}</p>
                      <p className="text-[11px] text-[#6b7280]">{branch.location}</p>
                    </div>
                    {isSelected && <Check className="h-4 w-4 text-[#1b7a2f]" />}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Center: Search Bar */}
      <div className="order-3 w-full sm:order-2 sm:mx-4 sm:max-w-[520px] sm:flex-1">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-4 h-4 w-4 text-[#4b5563]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-full border border-[#e7ede8] bg-white py-2.5 pr-9 pl-11 text-[13.5px] text-[#111827] placeholder-[#6b7280] shadow-[0_2px_10px_-4px_rgba(10,66,26,0.08)] transition outline-none focus:border-[#84c291] focus:ring-2 focus:ring-[#d9f0de]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-3 rounded-full p-1 text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Right: Notifications & Profile */}
      <div className="order-2 flex items-center gap-3.5 sm:order-3">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#e7ede8] bg-white text-[#111827] shadow-[0_2px_10px_-4px_rgba(10,66,26,0.12)] transition hover:bg-[#f4f8f5]"
            aria-label="Notifications"
          >
            <Bell className="h-[19px] w-[19px] fill-[#111827] text-[#111827]" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-[#e53935] px-1 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 z-30 mt-2 w-80 rounded-2xl border border-[#e7ede8] bg-white p-2 shadow-[0_14px_34px_-12px_rgba(10,66,26,0.22)]">
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-[13.5px] font-bold text-[#111827]">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-[11.5px] font-semibold text-[#1b7a2f] hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="scrollbar-hidden max-h-72 space-y-1 overflow-y-auto px-1">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-xl px-3 py-2.5 transition ${
                      item.unread ? 'bg-[#edf7ef]/70' : 'hover:bg-[#f7faf8]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[12.5px] font-semibold text-[#111827]">{item.title}</p>
                      {item.unread && (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#1b7a2f]" />
                      )}
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-[#4b5563]">{item.description}</p>
                    <p className="mt-1 text-[10.5px] text-[#9ca3af]">{item.time}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-2.5 rounded-full py-1 pr-1 transition hover:opacity-90"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0d4d1e] text-[15px] font-semibold text-white shadow-sm">
              A
            </div>
            <div className="hidden text-left leading-tight sm:block">
              <p className="text-[13.5px] font-semibold text-[#111827]">Admin</p>
              <div className="flex items-center gap-1 text-[11.5px] text-[#4b5563]">
                <span>Manager</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#4b5563]" />
              </div>
            </div>
          </button>

          {profileOpen && (
            <div className="absolute right-0 z-30 mt-2 w-52 rounded-2xl border border-[#e7ede8] bg-white p-1.5 shadow-[0_14px_34px_-12px_rgba(10,66,26,0.2)]">
              <div className="border-b border-[#edf2ee] px-3 py-2">
                <p className="text-[13px] font-semibold text-[#111827]">Admin User</p>
                <p className="text-[11px] text-[#6b7280]">admin@freshsips.pk</p>
              </div>
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-medium text-[#374151] hover:bg-[#f4f8f5]"
              >
                <UserCircle className="h-4 w-4 text-[#1b7a2f]" />
                Profile Details
              </button>
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-medium text-[#374151] hover:bg-[#f4f8f5]"
              >
                <Settings className="h-4 w-4 text-[#1b7a2f]" />
                Shop Preferences
              </button>
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-medium text-[#c62828] hover:bg-[#fef2f2]"
              >
                <LogOut className="h-4 w-4" />
                Sign Out (Demo)
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
