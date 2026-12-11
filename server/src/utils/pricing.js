export const FREE_GIFT_TIERS = [
  {
    threshold: 1500,
    id: 'gift-1500',
    title: 'Herbal Sea Buckthorn Toothpaste (Free Gift)',
    value: 180,
    label: '₹180 Gift'
  },
  {
    threshold: 3000,
    id: 'gift-3000',
    title: 'Ladakh Berry Travel Wellness Sachet Pack',
    value: 530,
    label: '₹530 Gift'
  },
  {
    threshold: 5000,
    id: 'gift-5000',
    title: 'Omega-7 Immunity Booster Mini Hamper',
    value: 1180,
    label: '₹1,180 Gift'
  }
];

/**
 * Computes line totals, MRP savings, coupon discount, free gifts, and grand total.
 */
export function calculateCartSummary(items, couponRow = null) {
  let subtotal = 0;
  let mrpTotal = 0;
  let itemCount = 0;

  for (const item of items) {
    const qty = Math.max(0, Number(item.quantity) || 0);
    const price = Number(item.price) || 0;
    const mrp = Math.max(price, Number(item.mrp) || price);
    subtotal += price * qty;
    mrpTotal += mrp * qty;
    itemCount += qty;
  }

  const mrpSavings = Math.max(0, Math.round((mrpTotal - subtotal) * 100) / 100);

  let discountAmount = 0;
  let appliedCoupon = null;
  let couponMessage = null;

  if (couponRow && couponRow.active) {
    if (subtotal >= couponRow.min_order) {
      if (couponRow.discount_type === 'percent') {
        discountAmount = Math.round(((subtotal * couponRow.discount_value) / 100) * 100) / 100;
      } else {
        discountAmount = Math.min(subtotal, Number(couponRow.discount_value) || 0);
      }
      appliedCoupon = {
        code: couponRow.code,
        discount_type: couponRow.discount_type,
        discount_value: couponRow.discount_value,
        description: couponRow.description
      };
    } else {
      couponMessage = `Add ₹${Math.ceil(couponRow.min_order - subtotal)} more to use ${couponRow.code}`;
    }
  }

  const shippingFee = 0; // Free shipping included across all packs
  const total = Math.max(0, Math.round((subtotal - discountAmount + shippingFee) * 100) / 100);
  const totalSavings = Math.round((mrpSavings + discountAmount) * 100) / 100;

  const unlockedGifts = FREE_GIFT_TIERS.filter((tier) => subtotal >= tier.threshold);
  const nextGiftTier = FREE_GIFT_TIERS.find((tier) => subtotal < tier.threshold) || null;
  const maxTierThreshold = FREE_GIFT_TIERS[FREE_GIFT_TIERS.length - 1].threshold;
  const giftProgressPct = Math.min(100, Math.round((subtotal / maxTierThreshold) * 100));

  return {
    itemCount,
    subtotal,
    mrpTotal,
    mrpSavings,
    discountAmount,
    totalSavings,
    shippingFee,
    total,
    appliedCoupon,
    couponMessage,
    unlockedGifts,
    nextGiftTier,
    giftTiers: FREE_GIFT_TIERS,
    giftProgressPct
  };
}
