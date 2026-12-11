import React, { useState, useEffect } from 'react';
import { X, Minus, Plus, Trash2, Tag, Gift, Sparkles, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatINR } from '../api/client.js';
import SafeImage from './SafeImage.jsx';

export default function CartDrawer({ allProducts = [] }) {
  const {
    cart,
    drawerOpen,
    setDrawerOpen,
    setCheckoutOpen,
    addItem,
    updateQuantity,
    removeItem,
    applyCoupon,
    showToast
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [showOffers, setShowOffers] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(14 * 60 + 45);

  useEffect(() => {
    if (!drawerOpen) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 15 * 60));
    }, 1000);
    return () => clearInterval(id);
  }, [drawerOpen]);

  if (!drawerOpen) return null;

  const { items = [], summary = {}, recommendations = [] } = cart;
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  // Shark Tank Favorite Omega-7 upsell product
  const omegaProduct = allProducts.find((p) => p.slug === 'omega-7-sea-buckthorn-oil-capsules');
  const omegaVar = omegaProduct?.variants?.[0];
  const omegaInCart = omegaVar ? items.some((i) => i.variantId === omegaVar.id) : false;

  const handleApplyCoupon = async (codeToUse) => {
    setCouponError('');
    try {
      await applyCoupon(codeToUse);
      setCouponInput('');
      showToast(codeToUse ? `Coupon ${codeToUse.toUpperCase()} applied!` : 'Coupon removed');
    } catch (err) {
      setCouponError(err.message);
    }
  };

  return (
    <div className="drawer-backdrop" onClick={() => setDrawerOpen(false)}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Shopping Cart">
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            background: '#fff',
            borderBottom: '1px solid var(--border-tan)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <strong style={{ fontFamily: 'var(--font-display)', fontSize: 16 }}>
            Your Cart ({summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'})
          </strong>
          <button
            type="button"
            aria-label="Close cart"
            onClick={() => setDrawerOpen(false)}
            style={{
              width: 34,
              height: 34,
              borderRadius: '999px',
              border: '1px solid var(--border-tan)',
              background: '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* 15-Minute Urgency Timer */}
        <div
          style={{
            background: 'var(--bg-ivory)',
            borderBottom: '1px solid var(--border-tan)',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            fontSize: 12,
            fontWeight: 600
          }}
        >
          <span>Offer reserved for</span>
          <span style={{ display: 'inline-flex', gap: 4 }}>
            {['0d', '0h', `${mins}m`, `${secs}s`].map((unit) => (
              <span
                key={unit}
                style={{
                  background: 'var(--peach-bar)',
                  color: 'var(--text-dark)',
                  padding: '2px 6px',
                  borderRadius: 5,
                  fontWeight: 700
                }}
              >
                {unit}
              </span>
            ))}
          </span>
        </div>

        {/* Scrollable Cart Body */}
        <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Tiered Free-Gift Progress Bar */}
          <div
            style={{
              background: '#fff',
              borderRadius: 12,
              border: '1px solid var(--border-tan)',
              padding: 12
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, marginBottom: 8 }}>
              <Gift size={15} color="var(--orange-primary)" />
              {summary.nextGiftTier ? (
                <span>
                  Add {formatINR(summary.nextGiftTier.threshold - summary.subtotal)} more to unlock{' '}
                  <strong style={{ color: 'var(--orange-primary)' }}>{summary.nextGiftTier.label}</strong>!
                </span>
              ) : (
                <span style={{ color: 'var(--sage-text)' }}>
                  🎉 All 3 Free Gifts Unlocked (Worth ₹1,890)!
                </span>
              )}
            </div>

            <div style={{ height: 8, borderRadius: 999, background: 'var(--border-tan)', overflow: 'hidden', marginBottom: 8 }}>
              <div
                style={{
                  width: `${summary.giftProgressPct || 0}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, var(--orange-primary), var(--olive-dark))',
                  transition: 'width 0.3s ease'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(92px, 1fr))', gap: 6, fontSize: 10, textAlign: 'center' }}>
              {(summary.giftTiers || []).map((tier) => {
                const unlocked = summary.subtotal >= tier.threshold;
                return (
                  <div
                    key={tier.id}
                    style={{
                      padding: '4px 6px',
                      borderRadius: 6,
                      background: unlocked ? 'var(--sage-bg)' : 'var(--bg-ivory)',
                      color: unlocked ? 'var(--sage-text)' : 'var(--text-muted)',
                      fontWeight: 700
                    }}
                  >
                    {unlocked ? '✓ ' : ''}₹{tier.threshold.toLocaleString('en-IN')} ({tier.label})
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cart Items */}
          {items.length === 0 ? (
            <div
              style={{
                background: '#fff',
                borderRadius: 14,
                border: '1px solid var(--border-tan)',
                padding: 28,
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: 32, marginBottom: 6 }}>🛒</div>
              <strong>Your cart is currently empty</strong>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                Select a Sea Buckthorn pack or add a recommendation below.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    background: '#fff',
                    borderRadius: 12,
                    border: '1px solid var(--border-tan)',
                    padding: 12,
                    display: 'flex',
                    gap: 12,
                    alignItems: 'center'
                  }}
                >
                  <div style={{ width: 62, height: 62, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border-tan)', flexShrink: 0 }}>
                    <SafeImage src={item.image} alt={item.title} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, lineHeight: 1.3 }}>{item.title}</div>
                    <span
                      style={{
                        display: 'inline-block',
                        marginTop: 3,
                        fontSize: 11,
                        background: 'var(--bg-ivory)',
                        border: '1px solid var(--border-tan)',
                        padding: '1px 7px',
                        borderRadius: 999
                      }}
                    >
                      {item.variantLabel}
                    </span>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--border-tan)', borderRadius: 7 }}>
                        <button
                          type="button"
                          aria-label="Decrease item quantity"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          style={{ padding: '4px 8px', background: 'none', border: 'none', cursor: 'pointer' }}
                        >
                          <Minus size={12} />
                        </button>
                        <span style={{ padding: '0 8px', fontSize: 12, fontWeight: 700 }}>{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase item quantity"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          style={{ padding: '4px 8px', background: 'none', border: 'none', cursor: 'pointer' }}
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <strong style={{ fontSize: 14 }}>{formatINR(item.price * item.quantity)}</strong>
                        {item.mrp > item.price && (
                          <div style={{ fontSize: 11, textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                            {formatINR(item.mrp * item.quantity)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove item"
                    onClick={() => removeItem(item.id)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Checkbox Upsell */}
          {omegaProduct && omegaVar && !omegaInCart && (
            <label
              style={{
                background: 'var(--bg-ivory)',
                border: '1px solid var(--border-strong)',
                borderRadius: 12,
                padding: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                cursor: 'pointer'
              }}
            >
              <input
                type="checkbox"
                checked={false}
                onChange={() => addItem(omegaProduct.id, omegaVar.id, 1, true)}
                style={{ width: 17, height: 17, accentColor: 'var(--orange-primary)' }}
              />
              <Sparkles size={16} color="var(--orange-primary)" />
              <div style={{ flex: 1, fontSize: 12 }}>
                <strong>Add Oil Capsule</strong> — Shark Tank Favorite Omega Supplement ✨
                <div style={{ color: 'var(--orange-primary)', fontWeight: 700 }}>{formatINR(omegaVar.price)}</div>
              </div>
            </label>
          )}

          {/* Coupon Input */}
          <div style={{ background: '#fff', borderRadius: 12, border: '1px solid var(--border-tan)', padding: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Tag size={14} color="var(--olive-dark)" /> Coupon &amp; Offers
              </span>
              <button
                type="button"
                onClick={() => setShowOffers((v) => !v)}
                style={{ background: 'none', border: 'none', fontSize: 12, fontWeight: 700, color: 'var(--orange-primary)', cursor: 'pointer' }}
              >
                {showOffers ? 'Hide offers' : 'View all offers'}
              </button>
            </div>

            {summary.appliedCoupon ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'var(--sage-bg)',
                  color: 'var(--sage-text)',
                  padding: '8px 12px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 700
                }}
              >
                <span>✓ {summary.appliedCoupon.code} applied (-{formatINR(summary.discountAmount)})</span>
                <button
                  type="button"
                  onClick={() => handleApplyCoupon('')}
                  style={{ background: 'none', border: 'none', color: 'var(--sage-text)', fontWeight: 700, cursor: 'pointer' }}
                >
                  Remove
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input
                  type="text"
                  placeholder="Enter code (e.g. WELLCOME5)"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  style={{
                    flex: '1 1 150px',
                    minWidth: 0,
                    padding: '8px 10px',
                    borderRadius: 8,
                    border: '1px solid var(--border-strong)',
                    fontSize: 13
                  }}
                />
                <button
                  type="button"
                  className="btn-olive-pill"
                  style={{ padding: '8px 16px', fontSize: 12 }}
                  onClick={() => handleApplyCoupon(couponInput)}
                >
                  Apply
                </button>
              </div>
            )}

            {couponError && <div style={{ fontSize: 12, color: '#B91C1C', marginTop: 6 }}>{couponError}</div>}
            {summary.couponMessage && (
              <div style={{ fontSize: 12, color: '#9A3412', marginTop: 6 }}>{summary.couponMessage}</div>
            )}

            {showOffers && (
              <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {[
                  { code: 'WELLCOME5', desc: 'Extra 5% OFF on all orders' },
                  { code: 'SEABUCK10', desc: '10% OFF on orders above ₹1,400' },
                  { code: 'WELLNESS200', desc: 'Flat ₹200 OFF above ₹2,200' }
                ].map((c) => (
                  <div
                    key={c.code}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '6px 10px',
                      background: 'var(--bg-ivory)',
                      borderRadius: 8,
                      fontSize: 12
                    }}
                  >
                    <div>
                      <strong>{c.code}</strong> — {c.desc}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon(c.code)}
                      style={{ background: 'none', border: 'none', color: 'var(--orange-primary)', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Apply
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recommended For You */}
          {recommendations.length > 0 && (
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Recommended For You</div>
              <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
                {recommendations.map((rec) => (
                  <div
                    key={rec.productId}
                    style={{
                      minWidth: 155,
                      background: '#fff',
                      borderRadius: 10,
                      border: '1px solid var(--border-tan)',
                      padding: 10,
                      flexShrink: 0
                    }}
                  >
                    <div style={{ height: 74, borderRadius: 8, overflow: 'hidden', marginBottom: 6 }}>
                      <SafeImage src={rec.image} alt={rec.title} />
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {rec.title}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--orange-primary)', fontWeight: 700, margin: '4px 0' }}>
                      {formatINR(rec.price)}
                    </div>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ width: '100%', justifyContent: 'center', padding: '5px 8px', fontSize: 11 }}
                      onClick={() => addItem(rec.productId, rec.variantId, 1, true)}
                    >
                      + Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Bottom Summary & PLACE ORDER */}
        <div
          style={{
            background: '#fff',
            borderTop: '1px solid var(--border-tan)',
            padding: '14px 18px'
          }}
        >
          {summary.totalSavings > 0 && (
            <div
              style={{
                background: 'var(--sage-bg)',
                color: 'var(--sage-text)',
                textAlign: 'center',
                fontSize: 12,
                fontWeight: 700,
                padding: '6px 10px',
                borderRadius: 8,
                marginBottom: 10
              }}
            >
              🎉 {formatINR(summary.totalSavings)} Saved so far!
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
            <span style={{ fontWeight: 600, fontSize: 14 }}>Estimated Total</span>
            <strong style={{ fontSize: 20 }}>{formatINR(summary.total)}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--sage-text)', fontWeight: 600, marginBottom: 12 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <ShieldCheck size={13} /> FREE shipping included
            </span>
            {summary.unlockedGifts?.length > 0 && (
              <span>+ {summary.unlockedGifts.length} Free Gift(s)</span>
            )}
          </div>

          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => {
              setDrawerOpen(false);
              setCheckoutOpen(true);
            }}
            style={{
              width: '100%',
              background: 'var(--olive-dark)',
              color: '#fff',
              border: 'none',
              borderRadius: 10,
              padding: '14px 18px',
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: 15,
              cursor: items.length === 0 ? 'not-allowed' : 'pointer',
              opacity: items.length === 0 ? 0.55 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <span>PLACE ORDER</span>
            <span style={{ fontSize: 11, fontWeight: 500, opacity: 0.9 }}>GPay • PhonePe • Paytm • Card</span>
          </button>
        </div>
      </div>
    </div>
  );
}
