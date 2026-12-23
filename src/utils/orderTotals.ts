import type { AppCustomizationState } from '../data/defaultConfig';
import { BoxPackOrderItem, CartItem, CouponRuleItem, SauceItem } from '../types/restaurant';
import { dishLineTotal } from './pricing';

export interface OrderChoices {
  items: CartItem[];
  packItems: BoxPackOrderItem[];
  sauceItems: { sauce: SauceItem; quantity: number }[];
  orderType: 'delivery' | 'pickup';
  tipPercent: number;
  couponCode: string;
}

const round = (amount: number) => +amount.toFixed(2);

export const findCoupon = (coupons: CouponRuleItem[] | undefined, code: string) =>
  code ? (coupons ?? []).find((c) => c.active && c.code.toUpperCase() === code.toUpperCase()) : undefined;

/** What an order costs. The cart shows it and the payment server charges it, so there is only one calculation. */
export function orderTotals(
  { items, packItems, sauceItems, orderType, tipPercent, couponCode }: OrderChoices,
  config: Pick<AppCustomizationState, 'pricingRules' | 'coupons' | 'restaurantInfo'>
) {
  const { pricingRules: pricing, restaurantInfo } = config;

  const subtotal = round(
    items.reduce((sum, item) => sum + dishLineTotal(item.dish, item.quantity, pricing), 0) +
      packItems.reduce((sum, box) => sum + box.totalPrice, 0) +
      sauceItems.reduce((sum, s) => sum + s.sauce.price * s.quantity, 0)
  );

  const freeThreshold = pricing.freeShippingThreshold ?? restaurantInfo.freeShippingThreshold ?? 20;
  const isFreeDelivery = subtotal >= freeThreshold;
  const deliveryFee = orderType === 'delivery' && !isFreeDelivery ? pricing.deliveryFee : 0;
  const pickupPct = pricing.pickupDiscountPercent ?? 5;
  const discountPickup = orderType === 'pickup' ? round(subtotal * (pickupPct / 100)) : 0;

  const coupon = findCoupon(config.coupons, couponCode);
  const isCouponEligible = coupon ? subtotal >= (coupon.minOrderAmount || 0) : false;
  const couponDiscount = coupon && isCouponEligible ? round((subtotal * coupon.discountPercent) / 100) : 0;

  const packagingFee = pricing.packagingFee || 0;
  const net = Math.max(0, subtotal - discountPickup - couponDiscount);
  const taxPct = pricing.taxPercent ?? 15;
  const taxAmount = round(pricing.taxIncludedInPrices ? (net * taxPct) / (100 + taxPct) : (net * taxPct) / 100);
  const tipAmount = round((subtotal * tipPercent) / 100);
  const total = Math.max(
    0,
    round(net + deliveryFee + packagingFee + (pricing.taxIncludedInPrices ? 0 : taxAmount) + tipAmount)
  );

  return {
    subtotal,
    freeThreshold,
    isFreeDelivery,
    deliveryFee,
    pickupPct,
    discountPickup,
    coupon,
    isCouponEligible,
    couponDiscount,
    packagingFee,
    taxPct,
    taxAmount,
    tipAmount,
    total,
  };
}
