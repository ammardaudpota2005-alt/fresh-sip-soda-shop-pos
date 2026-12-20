import React, { useMemo, useState } from 'react'
import {
  CupSoda,
  LayoutGrid,
  Plus,
  Minus,
  ShoppingCart,
  Trash2,
  X,
  Banknote,
  CreditCard,
  ReceiptText,
  CheckCircle2,
  Percent,
} from 'lucide-react'
import {
  POS_CATEGORIES,
  POS_PRODUCTS,
  INITIAL_CART_ITEMS,
  PAYMENT_METHODS,
  TAX_RATE,
} from '../data/posData'
import { formatPKR } from '../utils/formatters'

function PaymentBadge({ methodId, active }) {
  if (methodId === 'cash') {
    return (
      <Banknote
        className={`h-5 w-5 ${active ? 'text-white' : 'text-[#1b7a2f]'}`}
        strokeWidth={2}
      />
    )
  }
  if (methodId === 'card') {
    return (
      <CreditCard
        className={`h-5 w-5 ${active ? 'text-white' : 'text-[#0f5621]'}`}
        strokeWidth={2}
      />
    )
  }
  if (methodId === 'jazzcash') {
    return (
      <span
        className={`flex h-6 w-6 items-center justify-center rounded-full text-[8px] font-black tracking-tighter ${
          active ? 'bg-white text-[#c62828]' : 'bg-[#d32f2f] text-[#ffd600]'
        }`}
      >
        JC
      </span>
    )
  }
  return (
    <span
      className={`flex h-6 w-6 items-center justify-center rounded-full text-[13px] font-black leading-none ${
        active ? 'bg-white text-[#00a859]' : 'bg-[#00a859]/12 text-[#00a859]'
      }`}
    >
      e
    </span>
  )
}

export default function PosPage({ searchQuery = '', branchName = 'Main Branch', onNotify }) {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [cart, setCart] = useState(INITIAL_CART_ITEMS)
  const [discountPct, setDiscountPct] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [receipt, setReceipt] = useState(null)

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return POS_PRODUCTS.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all'
          ? product.category !== 'desserts'
          : product.category === selectedCategory
      const matchesSearch = !q || product.name.toLowerCase().includes(q)
      return matchesCategory && matchesSearch
    })
  }, [selectedCategory, searchQuery])

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  )

  const discountAmount = Math.round(subtotal * (Math.min(100, Math.max(0, Number(discountPct) || 0)) / 100))
  const taxableAmount = Math.max(0, subtotal - discountAmount)
  const taxAmount = Math.round(taxableAmount * TAX_RATE)
  const totalAmount = taxableAmount + taxAmount

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        )
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          qty: 1,
          image: product.image,
        },
      ]
    })
  }

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    )
  }

  const removeItem = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id))
  }

  const clearCart = () => {
    setCart([])
    setDiscountPct(0)
    onNotify?.('Order cleared.')
  }

  const handleProcessPayment = () => {
    if (cart.length === 0) {
      onNotify?.('Add at least one product to process payment.')
      return
    }
    const orderNum = `#ORD-${Math.floor(100 + Math.random() * 899)}`
    const methodLabel =
      PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.label ?? 'Cash'
    setReceipt({
      orderId: orderNum,
      branch: branchName,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      items: [...cart],
      subtotal,
      discountPct,
      discountAmount,
      taxAmount,
      totalAmount,
      paymentMethod: methodLabel,
    })
  }

  const handleStartNewOrder = () => {
    setReceipt(null)
    setCart([])
    setDiscountPct(0)
    onNotify?.('Payment completed! Ready for next order.')
  }

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4 px-4 pt-2 pb-6 sm:px-6 lg:flex-row lg:items-start lg:px-7">
      {/* LEFT: Category Pills + Product Grid */}
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {POS_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex shrink-0 items-center gap-2 rounded-2xl border px-3.5 py-2 text-[13px] font-semibold transition ${
                  isActive
                    ? 'border-[#125a24] bg-[#125a24] text-white shadow-[0_6px_14px_-6px_rgba(13,77,30,0.55)]'
                    : 'border-[#e6ede8] bg-white text-[#1f2937] shadow-[0_2px_8px_-4px_rgba(10,66,26,0.08)] hover:border-[#c8dfd0] hover:bg-[#f6faf7]'
                }`}
              >
                {cat.id === 'soda' ? (
                  <CupSoda className={`h-5 w-5 ${isActive ? 'text-white' : 'text-[#1b7a2f]'}`} />
                ) : cat.id === 'all' ? (
                  <LayoutGrid className={`h-4 w-4 ${isActive ? 'text-white' : 'text-[#111827]'}`} />
                ) : (
                  <img
                    src={cat.image}
                    alt=""
                    className="h-6 w-6 rounded-md object-contain"
                  />
                )}
                <span>{cat.label}</span>
              </button>
            )
          })}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="dashboard-card flex h-64 items-center justify-center text-[14px] text-[#6b7280]">
            No products match your search.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => addToCart(product)}
                className="group dashboard-card flex cursor-pointer flex-col overflow-hidden p-3 transition hover:-translate-y-0.5 hover:border-[#cfe3d3]"
              >
                <div className="flex h-[116px] items-center justify-center overflow-hidden rounded-xl bg-white p-1">
                  <img
                    src={product.image}
                    alt={product.name}
                    style={product.imgFilter ? { filter: product.imgFilter } : undefined}
                    className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <div className="mt-2.5 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-[#111827]">
                      {product.name}
                    </p>
                    <p className="mt-0.5 text-[12.5px] font-semibold text-[#374151]">
                      {formatPKR(product.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      addToCart(product)
                    }}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#136627] text-white shadow-sm transition hover:bg-[#0d4d1e] active:scale-95"
                    aria-label={`Add ${product.name}`}
                  >
                    <Plus className="h-4 w-4" strokeWidth={2.6} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* RIGHT: Current Order Cart Panel */}
      <aside className="dashboard-card flex h-[600px] w-full shrink-0 flex-col overflow-hidden lg:sticky lg:top-2 lg:h-[calc(100vh-92px)] lg:max-h-[calc(100vh-92px)] lg:w-[350px] xl:w-[372px]">
        {/* Dark Green Cart Header */}
        <div className="flex shrink-0 items-center justify-between bg-[#0f5a23] px-4 py-3 text-white">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" strokeWidth={2.2} />
            <h2 className="text-[15.5px] font-bold tracking-tight">Current Order</h2>
          </div>
          <button
            type="button"
            onClick={clearCart}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/35 bg-white/10 px-2.5 py-1 text-[11.5px] font-semibold text-white transition hover:bg-white/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear All</span>
          </button>
        </div>

        {/* Cart Items (Internally scrollable, hidden scrollbar) */}
        <div className="scrollbar-hidden min-h-0 flex-1 divide-y divide-[#eff3f0] overflow-y-auto px-4 py-1">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-[#6b7280]">
              <ShoppingCart className="mb-2 h-8 w-8 opacity-35" />
              <p className="text-[13px] font-medium">No items in order</p>
              <p className="text-[11.5px]">Tap any product to add it</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="flex items-center gap-2.5 py-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#edf2ee] bg-white p-0.5">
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
                  <p className="text-[11px] font-medium text-[#6b7280]">
                    {formatPKR(item.price)}
                  </p>
                </div>

                {/* Quantity Stepper */}
                <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#e3eae5] bg-[#f7faf8] px-1.5 py-1">
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, -1)}
                    className="flex h-5 w-5 items-center justify-center rounded-full text-[#374151] transition hover:bg-white hover:text-[#111827]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3 w-3" strokeWidth={2.5} />
                  </button>
                  <span className="min-w-[16px] text-center text-[12px] font-bold text-[#111827]">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, 1)}
                    className="flex h-5 w-5 items-center justify-center rounded-full text-[#374151] transition hover:bg-white hover:text-[#111827]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3 w-3" strokeWidth={2.5} />
                  </button>
                </div>

                {/* Line Total */}
                <span className="min-w-[60px] shrink-0 text-right text-[12px] font-bold text-[#111827]">
                  {formatPKR(item.price * item.qty)}
                </span>

                {/* Remove */}
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="shrink-0 rounded-md p-0.5 text-[#6b7280] transition hover:bg-[#fef2f2] hover:text-[#c62828]"
                  aria-label={`Remove ${item.name}`}
                >
                  <X className="h-3.5 w-3.5" strokeWidth={2.3} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Summary & Checkout (Pinned at bottom) */}
        <div className="shrink-0 border-t border-[#e9efeb] bg-white px-4 pt-3 pb-4">
          <div className="space-y-2 text-[13px]">
            <div className="flex items-center justify-between text-[#1f2937]">
              <span className="font-medium">Subtotal</span>
              <span className="font-bold text-[#111827]">{formatPKR(subtotal)}</span>
            </div>

            <div className="flex items-center justify-between gap-2 text-[#1f2937]">
              <div className="flex items-center gap-2">
                <span className="font-medium">Discount</span>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1b7a2f] text-white">
                  <Percent className="h-3 w-3" strokeWidth={2.8} />
                </span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={discountPct}
                  onChange={(e) => {
                    const val = e.target.value
                    setDiscountPct(val === '' ? '' : Math.min(100, Math.max(0, Number(val))))
                  }}
                  className="w-12 rounded-lg border border-[#dce4de] bg-white px-2 py-0.5 text-center text-[12px] font-semibold text-[#111827] outline-none focus:border-[#1b7a2f]"
                />
                <span className="text-[12px] font-medium text-[#4b5563]">%</span>
              </div>
              <span className="font-semibold text-[#111827]">{formatPKR(discountAmount)}</span>
            </div>

            <div className="flex items-center justify-between text-[#1f2937]">
              <span className="font-medium">Tax (15%)</span>
              <span className="font-bold text-[#111827]">{formatPKR(taxAmount)}</span>
            </div>
          </div>

          {/* Total Amount Highlight */}
          <div className="mt-3 flex items-center justify-between rounded-xl bg-[#d9f0dd] px-3.5 py-2.5">
            <span className="text-[14.5px] font-bold text-[#0c3f19]">Total Amount</span>
            <span className="text-[18px] font-extrabold tracking-tight text-[#0c3f19]">
              {formatPKR(totalAmount)}
            </span>
          </div>

          {/* Payment Method Selector */}
          <div className="mt-3 grid grid-cols-4 gap-2">
            {PAYMENT_METHODS.map((method) => {
              const isActive = paymentMethod === method.id
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPaymentMethod(method.id)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2.5 text-[11px] font-semibold transition ${
                    isActive
                      ? 'border-[#187c2f] bg-[#187c2f] text-white shadow-sm'
                      : 'border-[#e4ebe6] bg-[#fafcfa] text-[#1f2937] hover:border-[#bdd6c2] hover:bg-[#f2f8f3]'
                  }`}
                >
                  <PaymentBadge methodId={method.id} active={isActive} />
                  <span className="whitespace-nowrap">{method.label}</span>
                </button>
              )
            })}
          </div>

          {/* Process Payment Button */}
          <button
            type="button"
            onClick={handleProcessPayment}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#166e29] py-3 text-[14px] font-bold text-white shadow-[0_8px_18px_-8px_rgba(13,77,30,0.65)] transition hover:bg-[#0f5820] active:scale-[0.99]"
          >
            <ReceiptText className="h-[18px] w-[18px]" strokeWidth={2.2} />
            <span>Process Payment</span>
          </button>
        </div>
      </aside>

      {/* Receipt Confirmation Modal */}
      {receipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
          onClick={() => setReceipt(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#e6ede8] bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ddf3e1] text-[#156d29]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h3 className="mt-2 text-[17px] font-extrabold text-[#111827]">
                Payment Successful
              </h3>
              <p className="text-[12px] text-[#6b7280]">
                {receipt.orderId} • {receipt.branch} • {receipt.time}
              </p>
            </div>

            <div className="mt-4 max-h-44 divide-y divide-[#eff3f0] overflow-y-auto rounded-xl border border-[#edf2ee] px-3">
              {receipt.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between py-2 text-[12.5px]">
                  <span className="font-medium text-[#1f2937]">
                    {item.qty}x {item.name}
                  </span>
                  <span className="font-semibold text-[#111827]">
                    {formatPKR(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-3 space-y-1 text-[12.5px]">
              <div className="flex justify-between text-[#4b5563]">
                <span>Subtotal</span>
                <span>{formatPKR(receipt.subtotal)}</span>
              </div>
              {receipt.discountAmount > 0 && (
                <div className="flex justify-between text-[#156d29]">
                  <span>Discount ({receipt.discountPct}%)</span>
                  <span>-{formatPKR(receipt.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4b5563]">
                <span>Tax (15%)</span>
                <span>{formatPKR(receipt.taxAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-[#edf2ee] pt-2 text-[15px] font-extrabold text-[#0c3f19]">
                <span>Paid ({receipt.paymentMethod})</span>
                <span>{formatPKR(receipt.totalAmount)}</span>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="flex-1 rounded-xl bg-[#f3f6f4] py-2.5 text-[13px] font-semibold text-[#374151] hover:bg-[#e5ece7]"
              >
                Keep Open
              </button>
              <button
                type="button"
                onClick={handleStartNewOrder}
                className="flex-1 rounded-xl bg-[#0f5a23] py-2.5 text-[13px] font-bold text-white hover:bg-[#166e29]"
              >
                New Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
