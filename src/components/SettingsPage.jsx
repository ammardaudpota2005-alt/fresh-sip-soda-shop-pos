import React, { useMemo, useRef, useState } from 'react'
import {
  Settings,
  RotateCcw,
  LayoutGrid,
  ShoppingCart,
  ClipboardList,
  Box,
  Users,
  BarChart3,
  User,
  CreditCard,
  Bell,
  CloudUpload,
  Info,
  Palette,
  FileText,
  Image as ImageIcon,
  Globe,
  Calendar,
  Check,
  Printer,
  Package,
  Cloud,
} from 'lucide-react'

const SETTINGS_NAV = [
  { id: 'general', label: 'General Settings', desc: 'Basic system settings', icon: Settings },
  { id: 'appearance', label: 'Dashboard Settings', desc: 'Dashboard customization', icon: LayoutGrid },
  { id: 'pos', label: 'POS Settings', desc: 'POS options & features', icon: ShoppingCart },
  { id: 'orders', label: 'Order Settings', desc: 'Order management rules', icon: ClipboardList },
  { id: 'inventory', label: 'Inventory Settings', desc: 'Stock & product settings', icon: Box },
  { id: 'customers', label: 'Customer Settings', desc: 'Customer features', icon: Users },
  { id: 'reports', label: 'Report Settings', desc: 'Report options', icon: BarChart3 },
  { id: 'staff', label: 'Staff Settings', desc: 'Staff permissions', icon: User },
  { id: 'payments', label: 'Payment Settings', desc: 'Payment methods', icon: CreditCard },
  { id: 'notifications', label: 'Notification Settings', desc: 'Alerts & notifications', icon: Bell },
  { id: 'backup', label: 'Backup & Sync', desc: 'Backup, sync & restore', icon: CloudUpload },
  { id: 'system', label: 'System Info', desc: 'About the system', icon: Info },
]

const THEME_SWATCHES = [
  { id: 'dark-green', color: '#0d4d1e' },
  { id: 'fresh-green', color: '#1ba83a' },
  { id: 'white', color: '#ffffff', bordered: true },
  { id: 'light-gray', color: '#e5e7eb' },
  { id: 'slate', color: '#9ca3af' },
]

const DEFAULT_SETTINGS = {
  shopName: 'Fresh Sips',
  shopAddress: 'Main Branch, Karachi',
  currency: 'PKR (Rs)',
  timezone: 'Asia/Karachi',
  logo: null,
  themeColor: 'dark-green',
  layoutStyle: 'Modern (Default)',
  sidebarStyle: 'Fixed',
  language: 'English',
  defaultCategory: 'All Categories',
  defaultDiscount: 0,
  taxRate: 0,
  quickAdd: true,
  barcodeScan: true,
  printReceipt: true,
  tippingOptions: '5, 10, 15',
  autoPrint: 'After Payment',
  kitchenDisplay: true,
  lowStockAlert: 5,
  expiryAlertDays: 7,
  autoStockDeduct: true,
  lastBackup: 'Dec 15, 2026 • 10:24 AM',
  autoBackup: true,
  backupFreq: 'Daily',
  cloudSync: true,
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[22px] w-[42px] shrink-0 items-center rounded-full transition-colors duration-200 ${
        checked ? 'bg-[#127227]' : 'bg-[#d1d9d4]'
      }`}
    >
      <span
        className={`inline-block h-[16px] w-[16px] transform rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? 'translate-x-[22px]' : 'translate-x-[3px]'
        }`}
      />
    </button>
  )
}

function LayoutPreviewGraphic() {
  return (
    <div className="flex h-[108px] w-[112px] shrink-0 overflow-hidden rounded-xl border border-[#dce5de] bg-[#f7faf8] shadow-sm">
      <div className="flex w-6 flex-col gap-1.5 bg-[#0f5a23] p-1.5">
        <div className="h-2.5 w-2.5 rounded-full bg-[#d9f3a3]" />
        <div className="h-1.5 w-full rounded bg-white/40" />
        <div className="h-1.5 w-full rounded bg-white/25" />
        <div className="h-1.5 w-full rounded bg-white/25" />
        <div className="h-1.5 w-full rounded bg-white/25" />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-1.5">
        <div className="h-2 w-full rounded bg-[#dce8df]" />
        <div className="grid grid-cols-3 gap-1">
          <div className="h-4 rounded bg-white border border-[#e5ece7]" />
          <div className="h-4 rounded bg-white border border-[#e5ece7]" />
          <div className="h-4 rounded bg-white border border-[#e5ece7]" />
        </div>
        <div className="grid flex-1 grid-cols-3 gap-1">
          <div className="col-span-2 rounded bg-white border border-[#e5ece7]" />
          <div className="rounded bg-white border border-[#e5ece7]" />
        </div>
      </div>
    </div>
  )
}

export default function SettingsPage({ searchQuery = '', onNotify }) {
  const [activeSection, setActiveSection] = useState('general')
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const fileInputRef = useRef(null)

  const filteredNav = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return SETTINGS_NAV
    return SETTINGS_NAV.filter(
      (n) => n.label.toLowerCase().includes(q) || n.desc.toLowerCase().includes(q)
    )
  }, [searchQuery])

  const update = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS)
    onNotify?.('All settings have been reset to default.')
  }

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      update('logo', reader.result)
      onNotify?.('Shop logo preview updated.')
    }
    reader.readAsDataURL(file)
  }

  const handleBackupNow = () => {
    const now = new Date()
    const formatted =
      now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
      ' • ' +
      now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    update('lastBackup', formatted)
    onNotify?.('Backup completed successfully.')
  }

  const cardHighlight = (id) =>
    activeSection === id ? 'ring-2 ring-[#b5e1bf]' : ''

  return (
    <div className="mx-auto w-full max-w-[1440px] flex-1 space-y-4 px-4 pt-2 pb-6 sm:px-6 lg:px-7">
      {/* Page Title Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Settings className="h-9 w-9 text-[#0f5a23]" strokeWidth={2.2} />
          <div>
            <h1 className="text-[22px] leading-tight font-extrabold tracking-tight text-[#111827]">
              Settings
            </h1>
            <p className="text-[12px] font-medium text-[#4b5563]">
              Manage your complete system settings
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-xl border border-[#cce2d1] bg-[#eff8f1] px-4 py-2 text-[12.5px] font-semibold text-[#0f5a23] shadow-sm transition hover:bg-[#dff1e3]"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={2.2} />
          <span>Reset to Default</span>
        </button>
      </div>

      {/* Main Layout: Left Settings Menu + Right Cards Grid */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        {/* Left Sub-Navigation */}
        <aside className="dashboard-card w-full shrink-0 p-2 lg:w-[228px]">
          <nav className="space-y-0.5" aria-label="Settings sections">
            {filteredNav.map((item) => {
              const Icon = item.icon
              const isActive = activeSection === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition ${
                    isActive
                      ? 'bg-[#e3f4e6] text-[#0d4d1e]'
                      : 'text-[#1f2937] hover:bg-[#f6faf7]'
                  }`}
                >
                  {isActive && (
                    <span className="absolute top-2 bottom-2 left-0 w-1 rounded-r-full bg-[#127227]" />
                  )}
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      isActive ? 'text-[#0f5a23]' : 'text-[#14652a]'
                    }`}
                    strokeWidth={2.1}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-bold leading-tight">{item.label}</p>
                    <p className="truncate text-[10px] font-medium text-[#6b7280]">{item.desc}</p>
                  </div>
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Right 2-Column Settings Cards */}
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-4 xl:grid-cols-2">
          {/* 1. General Settings */}
          <div className={`dashboard-card p-4 sm:p-5 transition ${cardHighlight('general')}`}>
            <div className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-[#0f5a23]" strokeWidth={2.3} />
              <div>
                <h2 className="text-[15.5px] leading-tight font-bold text-[#111827]">
                  General Settings
                </h2>
                <p className="text-[11px] text-[#6b7280]">Configure basic system settings</p>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1 space-y-2.5">
                <label className="block text-[11.5px] font-semibold text-[#1f2937]">
                  Shop Name <span className="text-[#c62828]">*</span>
                  <input
                    type="text"
                    value={settings.shopName}
                    onChange={(e) => update('shopName', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#dfe6e1] px-3 py-1.5 text-[12.5px] font-medium outline-none focus:border-[#1b7a2f]"
                  />
                </label>

                <label className="block text-[11.5px] font-semibold text-[#1f2937]">
                  Shop Address
                  <input
                    type="text"
                    value={settings.shopAddress}
                    onChange={(e) => update('shopAddress', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#dfe6e1] px-3 py-1.5 text-[12.5px] font-medium outline-none focus:border-[#1b7a2f]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block text-[11.5px] font-semibold text-[#1f2937]">
                    Currency
                    <select
                      value={settings.currency}
                      onChange={(e) => update('currency', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#dfe6e1] bg-white px-2.5 py-1.5 text-[12px] font-medium outline-none focus:border-[#1b7a2f]"
                    >
                      <option>PKR (Rs)</option>
                      <option>USD ($)</option>
                      <option>AED</option>
                    </select>
                  </label>
                  <label className="block text-[11.5px] font-semibold text-[#1f2937]">
                    Timezone
                    <select
                      value={settings.timezone}
                      onChange={(e) => update('timezone', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#dfe6e1] bg-white px-2.5 py-1.5 text-[12px] font-medium outline-none focus:border-[#1b7a2f]"
                    >
                      <option>Asia/Karachi</option>
                      <option>Asia/Dubai</option>
                      <option>UTC</option>
                    </select>
                  </label>
                </div>
              </div>

              {/* Brand Logo Preview */}
              <div className="flex shrink-0 flex-col items-center gap-2">
                <div className="flex h-[112px] w-[112px] flex-col items-center justify-center rounded-2xl bg-[#0b4d1e] p-2 shadow-sm">
                  <img
                    src={settings.logo || '/images/logo-cup.jpg'}
                    alt="Shop logo"
                    className={`h-14 w-14 rounded-full object-cover ${
                      settings.logo ? '' : 'mix-blend-lighten'
                    }`}
                  />
                  <span className="mt-1 text-[13px] font-extrabold text-white">
                    Fresh <span className="text-[#d9f3a3]">Sips</span>
                  </span>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#dfe6e1] bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[#111827] hover:bg-[#f4f8f5]"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-[#156d29]" />
                  <span>Change Logo</span>
                </button>
              </div>
            </div>
          </div>

          {/* 2. Appearance Settings */}
          <div className={`dashboard-card p-4 sm:p-5 transition ${cardHighlight('appearance')}`}>
            <div className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-[#0f5a23]" strokeWidth={2.2} />
              <div>
                <h2 className="text-[15.5px] leading-tight font-bold text-[#111827]">
                  Appearance Settings
                </h2>
                <p className="text-[11px] text-[#6b7280]">Customize the look and feel</p>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[#1f2937]">Theme Color</span>
                  <div className="flex items-center gap-2">
                    {THEME_SWATCHES.map((sw) => {
                      const active = settings.themeColor === sw.id
                      return (
                        <button
                          key={sw.id}
                          type="button"
                          onClick={() => {
                            update('themeColor', sw.id)
                            onNotify?.(`Theme color set to ${sw.id.replace('-', ' ')}.`)
                          }}
                          className={`flex h-6 w-6 items-center justify-center rounded-full transition ${
                            sw.bordered ? 'border border-[#d1d5db]' : ''
                          } ${active ? 'ring-2 ring-[#0f5a23] ring-offset-2' : ''}`}
                          style={{ backgroundColor: sw.color }}
                          aria-label={sw.id}
                        >
                          {active && (
                            <Check
                              className={`h-3.5 w-3.5 ${
                                sw.id === 'white' || sw.id === 'light-gray'
                                  ? 'text-[#0f5a23]'
                                  : 'text-white'
                              }`}
                              strokeWidth={3}
                            />
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <label className="flex items-center justify-between gap-2 text-[12px] font-semibold text-[#1f2937]">
                  <span className="shrink-0">Layout Style</span>
                  <select
                    value={settings.layoutStyle}
                    onChange={(e) => update('layoutStyle', e.target.value)}
                    className="w-36 rounded-xl border border-[#dfe6e1] bg-white px-2.5 py-1.5 text-[12px] font-medium outline-none focus:border-[#1b7a2f]"
                  >
                    <option>Modern (Default)</option>
                    <option>Compact</option>
                    <option>Classic</option>
                  </select>
                </label>

                <label className="flex items-center justify-between gap-2 text-[12px] font-semibold text-[#1f2937]">
                  <span className="shrink-0">Sidebar Style</span>
                  <select
                    value={settings.sidebarStyle}
                    onChange={(e) => update('sidebarStyle', e.target.value)}
                    className="w-36 rounded-xl border border-[#dfe6e1] bg-white px-2.5 py-1.5 text-[12px] font-medium outline-none focus:border-[#1b7a2f]"
                  >
                    <option>Fixed</option>
                    <option>Collapsible</option>
                  </select>
                </label>

                <label className="flex items-center justify-between gap-2 text-[12px] font-semibold text-[#1f2937]">
                  <span className="shrink-0">Default Language</span>
                  <div className="relative w-36">
                    <Globe className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-[#156d29]" />
                    <select
                      value={settings.language}
                      onChange={(e) => update('language', e.target.value)}
                      className="w-full rounded-xl border border-[#dfe6e1] bg-white py-1.5 pr-2.5 pl-7 text-[12px] font-medium outline-none focus:border-[#1b7a2f]"
                    >
                      <option>English</option>
                      <option>Urdu</option>
                    </select>
                  </div>
                </label>
              </div>

              <LayoutPreviewGraphic />
            </div>
          </div>

          {/* 3. POS Settings */}
          <div className={`dashboard-card p-4 sm:p-5 transition ${cardHighlight('pos')}`}>
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-[#0f5a23]" strokeWidth={2.2} />
              <div>
                <h2 className="text-[15.5px] leading-tight font-bold text-[#111827]">
                  POS Settings
                </h2>
                <p className="text-[11px] text-[#6b7280]">Configure POS system options</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2.5">
                <label className="flex items-center justify-between gap-2 text-[11.5px] font-semibold text-[#1f2937]">
                  <span>Default Category</span>
                  <select
                    value={settings.defaultCategory}
                    onChange={(e) => update('defaultCategory', e.target.value)}
                    className="w-28 rounded-xl border border-[#dfe6e1] bg-white px-2 py-1 text-[11.5px] font-medium outline-none focus:border-[#1b7a2f]"
                  >
                    <option>All Categories</option>
                    <option>Soda</option>
                    <option>Juices</option>
                    <option>Ice Cream</option>
                    <option>Milkshakes</option>
                  </select>
                </label>

                <label className="flex items-center justify-between gap-2 text-[11.5px] font-semibold text-[#1f2937]">
                  <span>Default Discount (%)</span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={settings.defaultDiscount}
                    onChange={(e) => update('defaultDiscount', Number(e.target.value))}
                    className="w-20 rounded-xl border border-[#dfe6e1] px-2.5 py-1 text-[12px] font-medium outline-none focus:border-[#1b7a2f]"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 text-[11.5px] font-semibold text-[#1f2937]">
                  <span>Tax Rate (%)</span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={settings.taxRate}
                    onChange={(e) => update('taxRate', Number(e.target.value))}
                    className="w-20 rounded-xl border border-[#dfe6e1] px-2.5 py-1 text-[12px] font-medium outline-none focus:border-[#1b7a2f]"
                  />
                </label>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[#1f2937]">Enable Quick Add</span>
                  <Toggle
                    checked={settings.quickAdd}
                    onChange={(v) => update('quickAdd', v)}
                    label="Enable Quick Add"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[#1f2937]">
                    Enable Barcode Scan
                  </span>
                  <Toggle
                    checked={settings.barcodeScan}
                    onChange={(v) => update('barcodeScan', v)}
                    label="Enable Barcode Scan"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[#1f2937]">Print Receipt</span>
                  <Toggle
                    checked={settings.printReceipt}
                    onChange={(v) => update('printReceipt', v)}
                    label="Print Receipt"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4. Order Settings */}
          <div className={`dashboard-card p-4 sm:p-5 transition ${cardHighlight('orders')}`}>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#0f5a23]" strokeWidth={2.2} />
              <div>
                <h2 className="text-[15.5px] leading-tight font-bold text-[#111827]">
                  Order Settings
                </h2>
                <p className="text-[11px] text-[#6b7280]">Manage order related settings</p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1 space-y-3">
                <label className="flex items-center justify-between gap-2 text-[12px] font-semibold text-[#1f2937]">
                  <span>Tipping Option (%)</span>
                  <input
                    type="text"
                    value={settings.tippingOptions}
                    onChange={(e) => update('tippingOptions', e.target.value)}
                    className="w-28 rounded-xl border border-[#dfe6e1] px-2.5 py-1 text-[12px] font-medium outline-none focus:border-[#1b7a2f]"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 text-[12px] font-semibold text-[#1f2937]">
                  <span>Order Auto-Print</span>
                  <select
                    value={settings.autoPrint}
                    onChange={(e) => update('autoPrint', e.target.value)}
                    className="w-28 rounded-xl border border-[#dfe6e1] bg-white px-2 py-1 text-[11.5px] font-medium outline-none focus:border-[#1b7a2f]"
                  >
                    <option>After Payment</option>
                    <option>On Order</option>
                    <option>Manual</option>
                  </select>
                </label>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[#1f2937]">Kitchen Display</span>
                  <Toggle
                    checked={settings.kitchenDisplay}
                    onChange={(v) => update('kitchenDisplay', v)}
                    label="Kitchen Display"
                  />
                </div>
              </div>

              <div className="hidden h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#f3f6f4] text-[#374151] sm:flex">
                <Printer className="h-12 w-12 text-[#374151]" strokeWidth={1.6} />
                <span className="mt-0.5 text-[9.5px] font-semibold text-[#156d29]">Ready</span>
              </div>
            </div>
          </div>

          {/* 5. Inventory Settings */}
          <div className={`dashboard-card p-4 sm:p-5 transition ${cardHighlight('inventory')}`}>
            <div className="flex items-center gap-2">
              <Box className="h-5 w-5 text-[#0f5a23]" strokeWidth={2.2} />
              <div>
                <h2 className="text-[15.5px] leading-tight font-bold text-[#111827]">
                  Inventory Settings
                </h2>
                <p className="text-[11px] text-[#6b7280]">Stock and inventory options</p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1 space-y-3">
                <label className="flex items-center justify-between gap-2 text-[12px] font-semibold text-[#1f2937]">
                  <span>Low Stock Alert</span>
                  <input
                    type="number"
                    min="0"
                    value={settings.lowStockAlert}
                    onChange={(e) => update('lowStockAlert', Number(e.target.value))}
                    className="w-20 rounded-xl border border-[#dfe6e1] px-2.5 py-1 text-[12px] font-medium outline-none focus:border-[#1b7a2f]"
                  />
                </label>

                <label className="flex items-center justify-between gap-2 text-[12px] font-semibold text-[#1f2937]">
                  <span>Expiry Alert (Days)</span>
                  <input
                    type="number"
                    min="1"
                    value={settings.expiryAlertDays}
                    onChange={(e) => update('expiryAlertDays', Number(e.target.value))}
                    className="w-20 rounded-xl border border-[#dfe6e1] px-2.5 py-1 text-[12px] font-medium outline-none focus:border-[#1b7a2f]"
                  />
                </label>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[#1f2937]">
                    Auto Stock Deduct
                  </span>
                  <Toggle
                    checked={settings.autoStockDeduct}
                    onChange={(v) => update('autoStockDeduct', v)}
                    label="Auto Stock Deduct"
                  />
                </div>
              </div>

              <div className="hidden h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#e9f5eb] sm:flex">
                <Package className="h-12 w-12 text-[#c28b51]" strokeWidth={1.7} />
                <span className="text-[9.5px] font-semibold text-[#156d29]">Stock Sync</span>
              </div>
            </div>
          </div>

          {/* 6. Backup & Sync */}
          <div className={`dashboard-card p-4 sm:p-5 transition ${cardHighlight('backup')}`}>
            <div className="flex items-center gap-2">
              <CloudUpload className="h-5 w-5 text-[#0f5a23]" strokeWidth={2.2} />
              <div>
                <h2 className="text-[15.5px] leading-tight font-bold text-[#111827]">
                  Backup &amp; Sync
                </h2>
                <p className="text-[11px] text-[#6b7280]">Your data, always safe</p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[#1f2937]">Last Backup</span>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-xl border border-[#dfe6e1] bg-[#f8faf8] px-2.5 py-1 text-[10.5px] font-medium text-[#374151]">
                      <Calendar className="h-3 w-3 text-[#156d29]" />
                      {settings.lastBackup}
                    </span>
                    <button
                      type="button"
                      onClick={handleBackupNow}
                      className="rounded-xl bg-[#0d4d1e] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#14652a]"
                    >
                      Backup Now
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[#1f2937]">Auto Backup</span>
                  <div className="flex items-center gap-2">
                    <Toggle
                      checked={settings.autoBackup}
                      onChange={(v) => update('autoBackup', v)}
                      label="Auto Backup"
                    />
                    <select
                      value={settings.backupFreq}
                      onChange={(e) => update('backupFreq', e.target.value)}
                      className="rounded-xl border border-[#dfe6e1] bg-white px-2.5 py-1 text-[11.5px] font-medium outline-none focus:border-[#1b7a2f]"
                    >
                      <option>Daily</option>
                      <option>Weekly</option>
                      <option>Hourly</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[#1f2937]">Cloud Sync</span>
                  <div className="flex items-center gap-2">
                    <Toggle
                      checked={settings.cloudSync}
                      onChange={(v) => update('cloudSync', v)}
                      label="Cloud Sync"
                    />
                    <span className="text-[11.5px] font-medium text-[#374151]">Enable Sync</span>
                  </div>
                </div>
              </div>

              <div className="relative hidden h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-[#f3f8f4] sm:flex">
                <Cloud className="h-14 w-14 text-[#1d5e8a]" strokeWidth={1.6} />
                <span className="absolute bottom-5 flex h-6 w-6 items-center justify-center rounded-full bg-[#1fa03c] text-white shadow-sm">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
