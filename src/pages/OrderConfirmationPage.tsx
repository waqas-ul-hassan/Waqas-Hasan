import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Gift, MessageCircle, Printer, Truck } from 'lucide-react';
import { useStore } from '../store/useStore';
import {
  buildWhatsAppSupportUrl,
  formatMoney,
  FREE_GIFT_NAME,
} from '../lib/commerce/engine';
import { BrandMark } from '../components/BrandMark';

export function OrderConfirmationPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const orders = useStore((s) => s.orders);
  const confirmCodOrder = useStore((s) => s.confirmCodOrder);
  const announcementDismissed = useStore((s) => s.announcementDismissed);

  const order = orders.find((o) => o.id === orderId) ?? orders[0];
  const headerOffsetClass = announcementDismissed ? 'pt-[72px]' : 'pt-[108px]';

  if (!order) {
    return (
      <div className={`${headerOffsetClass} bg-[#FAFAF9] min-h-screen`}>
        <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-5">
          <h1 className="font-serif text-[32px] text-[#141414]">Order Not Found</h1>
          <Link
            to="/collections"
            className="inline-flex items-center justify-center h-11 px-6 bg-[#0F3D2E] text-white text-[11px] font-medium uppercase tracking-[0.16em]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`${headerOffsetClass} bg-[#FAFAF9] min-h-screen`}>
      <div className="mx-auto max-w-3xl px-4 sm:px-8 py-12">
        <div className="bg-white border border-[#E4E4E7] p-6 sm:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E4E4E7] pb-6">
            <BrandMark size="sm" />
            <div className="text-left sm:text-right">
              <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
                Official Order Invoice
              </p>
              <p className="font-mono text-[16px] font-medium text-[#141414] mt-0.5">
                {order.id}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-5 bg-[#ECF3F0] border border-[#0F3D2E]/20">
            <CheckCircle2 className="w-5 h-5 text-[#0F3D2E] mt-0.5 shrink-0" />
            <div className="space-y-1">
              <h1 className="font-serif text-[26px] text-[#141414]">
                Thank you, {order.shippingAddress.firstName}!
              </h1>
              <p className="text-[13.5px] text-[#52525B]">
                Your Women’s Shalwar Kameez order has been registered with Brand Studio
                Lahore Atelier.
              </p>
            </div>
          </div>

          {order.paymentMethod === 'cod' && !order.codConfirmed && (
            <div className="p-4 border border-[#0F3D2E]/30 bg-[#FAFAF9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-[13px] text-[#141414]">
                <strong>Cash on Delivery Verification:</strong> Confirm dispatch now
                to skip the verification call.
              </p>
              <button
                type="button"
                onClick={() => confirmCodOrder(order.id)}
                className="h-10 px-4 bg-[#0F3D2E] text-white text-[11px] font-medium uppercase tracking-[0.14em] shrink-0 cursor-pointer"
              >
                Confirm COD Dispatch
              </button>
            </div>
          )}

          {/* Ordered Items */}
          <div className="space-y-3">
            <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
              Shalwar Kameez Items
            </p>
            <ul className="divide-y divide-[#E4E4E7] border-y border-[#E4E4E7]">
              {order.items.map((item) => (
                <li key={item.key} className="py-4 flex justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-serif text-[17px] text-[#141414]">{item.title}</p>
                    <p className="text-[11.5px] font-mono text-[#52525B]">
                      {item.colorName} · Size {item.size} · Qty {item.quantity}
                    </p>
                    {item.customMeasurements && (
                      <p className="text-[11px] text-[#0F3D2E]">
                        Custom Measurements ({item.customMeasurements.unit}): Kameez{' '}
                        {item.customMeasurements.shirtLength}, Chest{' '}
                        {item.customMeasurements.chest}, Shalwar{' '}
                        {item.customMeasurements.shalwarLength}
                      </p>
                    )}
                  </div>
                  <span className="font-mono text-[13px] text-[#141414] shrink-0">
                    {formatMoney(item.pricePkr * item.quantity, order.currency)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {order.freeGiftIncluded && (
            <div className="p-3 bg-[#ECF3F0] border border-[#0F3D2E]/20 flex items-center gap-2 text-[12.5px] text-[#0F3D2E]">
              <Gift className="w-4 h-4" />
              Complimentary Gift Included: {FREE_GIFT_NAME}
            </div>
          )}

          {order.giftWrap && (
            <div className="p-3.5 bg-[#FAFAF9] border border-[#0F3D2E]/25 text-[12.5px] space-y-1">
              <p className="font-medium text-[#0F3D2E] flex items-center gap-2">
                <Gift className="w-4 h-4" />
                Complimentary Luxury Gift Box &amp; Printed Note
              </p>
              {order.giftNote && (
                <p className="text-[#52525B] italic">“{order.giftNote}”</p>
              )}
            </div>
          )}

          <div className="space-y-1.5 text-[13.5px] pt-2">
            <div className="flex justify-between text-[#52525B]">
              <span>Subtotal</span>
              <span className="font-mono text-[#141414]">
                {formatMoney(order.subtotalPkr, order.currency)}
              </span>
            </div>
            {order.discountPkr > 0 && (
              <div className="flex justify-between text-[#0F3D2E]">
                <span>Total Savings</span>
                <span className="font-mono">
                  −{formatMoney(order.discountPkr, order.currency)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-[#52525B]">
              <span>Shipping ({order.shippingMethod.label})</span>
              <span className="font-mono text-[#141414]">
                {order.shippingPkr === 0
                  ? 'FREE'
                  : formatMoney(order.shippingPkr, order.currency)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#E4E4E7] font-medium text-[16px] text-[#141414]">
              <span>Total Paid / Due</span>
              <span className="font-mono">{formatMoney(order.totalPkr, order.currency)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-[#E4E4E7]">
            <button
              type="button"
              onClick={() => window.print()}
              className="h-11 px-5 border border-[#E4E4E7] text-[#141414] text-[11px] font-medium uppercase tracking-[0.15em] hover:border-[#0F3D2E] inline-flex items-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Print Invoice
            </button>
            <Link
              to={`/track-order?q=${encodeURIComponent(order.id)}`}
              className="h-11 px-5 border border-[#0F3D2E] text-[#0F3D2E] text-[11px] font-medium uppercase tracking-[0.15em] hover:bg-[#ECF3F0] inline-flex items-center gap-2"
            >
              <Truck className="w-4 h-4" /> Track Order
            </Link>
            <a
              href={buildWhatsAppSupportUrl(
                `Assalam-o-Alaikum Brand Studio, sharing my Order ID ${order.id} for tracking updates.`
              )}
              target="_blank"
              rel="noreferrer"
              className="h-11 px-5 border border-[#0F3D2E] text-[#0F3D2E] text-[11px] font-medium uppercase tracking-[0.15em] hover:bg-[#ECF3F0] inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp Tracking
            </a>
            <Link
              to="/collections"
              className="h-11 px-6 bg-[#0F3D2E] text-white text-[11px] font-medium uppercase tracking-[0.16em] hover:bg-[#16523F] inline-flex items-center"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
