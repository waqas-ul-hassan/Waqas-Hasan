import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { User } from 'firebase/auth';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Gift,
  HardDrive,
  Loader2,
  Mail,
  MessageCircle,
  Printer,
  Radio,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import {
  BRAND_SUPPORT_EMAIL,
  BRAND_WHATSAPP_DISPLAY,
  buildOrderGmailComposeUrl,
  buildWhatsAppCheckoutOrderUrl,
  formatMoney,
  FREE_GIFT_NAME,
} from '../lib/commerce/engine';
import {
  connectGmailSender,
  formatGoogleAuthError,
  getGoogleSessionSnapshot,
  initGoogleSession,
  saveOrderInvoiceToDrive,
  sendOrderConfirmationEmail,
  signInWithGoogle,
} from '../lib/workspace/googleWorkspace';
import { BrandMark } from '../components/BrandMark';

type PendingWorkspaceAction = 'gmail' | 'drive' | null;

export function OrderConfirmationPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const orders = useStore((s) => s.orders);
  const confirmCodOrder = useStore((s) => s.confirmCodOrder);
  const updateOrder = useStore((s) => s.updateOrder);
  const announcementDismissed = useStore((s) => s.announcementDismissed);

  const initialSession = getGoogleSessionSnapshot();
  const [googleUser, setGoogleUser] = useState<User | null>(initialSession.user);
  const [gmailToken, setGmailToken] = useState<string | null>(
    initialSession.gmailToken ?? initialSession.workspaceToken
  );
  const [workspaceToken, setWorkspaceToken] = useState<string | null>(
    initialSession.workspaceToken
  );
  const [isConnectingGmail, setIsConnectingGmail] = useState(false);
  const [isConnectingDrive, setIsConnectingDrive] = useState(false);
  const [confirmAction, setConfirmAction] =
    useState<PendingWorkspaceAction>(null);
  const [isRunningAction, setIsRunningAction] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    return initGoogleSession((snap) => {
      setGoogleUser(snap.user);
      setGmailToken(snap.gmailToken ?? snap.workspaceToken);
      setWorkspaceToken(snap.workspaceToken);
    });
  }, []);

  const order = orders.find((o) => o.id === orderId) ?? orders[0];
  const headerOffsetClass = announcementDismissed ? 'pt-[68px]' : 'pt-[100px]';

  if (!order) {
    return (
      <div className={`${headerOffsetClass} bg-white min-h-screen`}>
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

  const whatsAppCheckoutUrl = buildWhatsAppCheckoutOrderUrl(order);
  const gmailComposeUrl = buildOrderGmailComposeUrl(order);

  const handleRequestGmailSend = async () => {
    setActionError(null);
    if (gmailToken) {
      setConfirmAction('gmail');
      return;
    }
    setIsConnectingGmail(true);
    try {
      const res = await connectGmailSender();
      setGoogleUser(res.user);
      setGmailToken(res.accessToken);
      setConfirmAction('gmail');
    } catch (err) {
      setActionError(formatGoogleAuthError(err));
    } finally {
      setIsConnectingGmail(false);
    }
  };

  const handleRequestDriveSave = async () => {
    setActionError(null);
    if (workspaceToken) {
      setConfirmAction('drive');
      return;
    }
    setIsConnectingDrive(true);
    try {
      const res = await signInWithGoogle();
      setGoogleUser(res.user);
      setWorkspaceToken(res.accessToken);
      setGmailToken(res.accessToken);
      setConfirmAction('drive');
    } catch (err) {
      setActionError(formatGoogleAuthError(err));
    } finally {
      setIsConnectingDrive(false);
    }
  };

  const handleExecuteWorkspaceAction = async () => {
    if (!confirmAction) return;
    setIsRunningAction(true);
    setActionError(null);
    setActionNotice(null);

    try {
      if (confirmAction === 'gmail' && gmailToken) {
        const res = await sendOrderConfirmationEmail(gmailToken, order);
        updateOrder(order.id, {
          emailSent: true,
          emailRecipients: res.recipients,
          googleAccountEmail: googleUser?.email ?? undefined,
        });
        setActionNotice(
          `Order confirmation email sent via Gmail to ${res.recipients.join(' and ')}.`
        );
      } else if (confirmAction === 'drive' && workspaceToken) {
        const saved = await saveOrderInvoiceToDrive(workspaceToken, order);
        updateOrder(order.id, { driveInvoiceUrl: saved.webViewLink });
        setActionNotice(
          `Saved Brand-Studio-Invoice-${order.id}.html to your Google Drive.`
        );
      }
      setConfirmAction(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Workspace request could not be completed.'
      );
    } finally {
      setIsRunningAction(false);
    }
  };

  return (
    <div className={`${headerOffsetClass} bg-white min-h-screen`}>
      <div className="mx-auto max-w-3xl px-4 sm:px-8 py-12">
        <div className="bg-white border border-[#E5E7EB] p-6 sm:p-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E7EB] pb-6">
            <BrandMark size="sm" />
            <div className="text-left sm:text-right space-y-1">
              <p className="text-[10.5px] font-mono uppercase tracking-[0.18em] text-[#0F3D2E]">
                Unique Order Number
              </p>
              <div className="flex items-center sm:justify-end gap-2">
                <p
                  data-testid="confirmed-order-id"
                  className="font-mono text-[16px] font-semibold text-[#111111]"
                >
                  {order.id}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(order.id).catch(() => {});
                    setCopiedId(true);
                    window.setTimeout(() => setCopiedId(false), 1800);
                  }}
                  aria-label={`Copy Order ID ${order.id}`}
                  className="h-7 px-2 border border-[#E5E7EB] text-[10px] font-mono uppercase tracking-[0.1em] text-[#111111] hover:border-[#0F3D2E] hover:text-[#0F3D2E] inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedId ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedId ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="text-[11px] font-mono text-[#52525B] flex items-center sm:justify-end gap-1.5">
                <Radio className="w-3 h-3 text-[#0F3D2E]" />
                {order.cloudTracked
                  ? 'Live Cloud Tracking Active'
                  : 'Instant Order Tracking Ready'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-5 bg-[#ECF3F0] border border-[#0F3D2E]/20">
            <CheckCircle2 className="w-5 h-5 text-[#0F3D2E] mt-0.5 shrink-0" />
            <div className="space-y-1.5 flex-1">
              <h1 className="font-serif text-[26px] text-[#111111]">
                Thank you, {order.shippingAddress.firstName}!
              </h1>
              <p className="text-[13.5px] text-[#52525B]">
                Your Women’s Shalwar Kameez order has been registered with Brand Studio
                Lahore Atelier ({BRAND_SUPPORT_EMAIL}). Save your unique Order Number{' '}
                <strong className="font-mono text-[#111111]">{order.id}</strong> for
                real-time live order tracking.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <Link
                  to={`/track-order?q=${encodeURIComponent(order.id)}`}
                  data-testid="order-live-track-link"
                  className="h-10 px-5 bg-[#111111] text-white text-[11px] font-medium uppercase tracking-[0.15em] hover:bg-[#0F3D2E] inline-flex items-center gap-2 transition-colors"
                >
                  <Truck className="w-4 h-4" />
                  Live Track Order
                </Link>
                <a
                  href={whatsAppCheckoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="order-whatsapp-dispatch-link"
                  className="h-10 px-5 bg-[#0F3D2E] text-white text-[11px] font-medium uppercase tracking-[0.15em] hover:bg-[#16523F] inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send Order Details on WhatsApp ({BRAND_WHATSAPP_DISPLAY})
                </a>
                <a
                  href={gmailComposeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="order-gmail-compose-link"
                  className="h-10 px-4 border border-[#0F3D2E] bg-white text-[#0F3D2E] text-[11px] font-medium uppercase tracking-[0.14em] hover:bg-[#ECF3F0] inline-flex items-center gap-1.5"
                >
                  <Mail className="w-4 h-4" />
                  Email Client &amp; Store
                </a>
              </div>
            </div>
          </div>

          {/* Client Delivery & Email Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
            <div className="p-4 bg-[#FAFAF9] border border-[#E4E4E7] space-y-1">
              <p className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#0F3D2E]">
                Client Delivery Details
              </p>
              <p className="font-medium text-[#141414]">
                {order.shippingAddress.firstName} {order.shippingAddress.lastName}
              </p>
              <p className="text-[#52525B]">{order.shippingAddress.email}</p>
              <p className="text-[#52525B] font-mono text-[12px]">
                {order.shippingAddress.phone}
              </p>
              <p className="text-[#52525B]">
                {order.shippingAddress.address1}, {order.shippingAddress.city}{' '}
                {order.shippingAddress.postalCode}, {order.shippingAddress.country}
              </p>
            </div>

            <div className="p-4 bg-[#FAFAF9] border border-[#E4E4E7] space-y-2.5">
              <p className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#0F3D2E]">
                Gmail Receipt &amp; Google Drive Backup
              </p>
              {order.emailSent ? (
                <p className="text-[12.5px] text-[#0F3D2E] flex items-start gap-1.5">
                  <Mail className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>
                    Email sent via Gmail to{' '}
                    <span className="font-mono">
                      {(order.emailRecipients ?? [order.shippingAddress.email, BRAND_SUPPORT_EMAIL]).join(', ')}
                    </span>
                  </span>
                </p>
              ) : (
                <p className="text-[12.5px] text-[#52525B]">
                  Send an official receipt to{' '}
                  <span className="font-mono text-[#141414]">
                    {order.shippingAddress.email}
                  </span>{' '}
                  &amp; <span className="font-mono text-[#141414]">{BRAND_SUPPORT_EMAIL}</span>.
                </p>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                {!order.emailSent && (
                  <button
                    type="button"
                    onClick={handleRequestGmailSend}
                    disabled={isConnectingGmail}
                    className="h-9 px-3.5 bg-[#0F3D2E] text-white text-[10.5px] font-medium uppercase tracking-[0.12em] hover:bg-[#16523F] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {isConnectingGmail ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Mail className="w-3.5 h-3.5" />
                    )}
                    Auto Send Gmail
                  </button>
                )}
                {order.driveInvoiceUrl ? (
                  <a
                    href={order.driveInvoiceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-9 px-3.5 border border-[#0F3D2E] text-[#0F3D2E] text-[10.5px] font-medium uppercase tracking-[0.12em] hover:bg-[#ECF3F0] inline-flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open in Drive
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={handleRequestDriveSave}
                    disabled={isConnectingDrive}
                    className="h-9 px-3.5 border border-[#0F3D2E] text-[#0F3D2E] text-[10.5px] font-medium uppercase tracking-[0.12em] hover:bg-[#ECF3F0] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {isConnectingDrive ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <HardDrive className="w-3.5 h-3.5" />
                    )}
                    Save to Drive
                  </button>
                )}
              </div>
            </div>
          </div>

          {actionNotice && (
            <div className="p-3.5 bg-[#ECF3F0] border border-[#0F3D2E]/30 text-[#0F3D2E] text-[13px] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{actionNotice}</span>
            </div>
          )}

          {actionError && (
            <div
              role="alert"
              className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[12.5px] leading-relaxed"
            >
              {actionError}
            </div>
          )}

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
              href={whatsAppCheckoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-11 px-5 border border-[#0F3D2E] text-[#0F3D2E] text-[11px] font-medium uppercase tracking-[0.15em] hover:bg-[#ECF3F0] inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp Order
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

      {/* Explicit Confirmation Modal for Gmail Send or Google Drive Upload */}
      {confirmAction && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#141414]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white border border-[#E4E4E7] shadow-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#E4E4E7] pb-3">
              <h2 className="font-serif text-[22px] text-[#141414]">
                {confirmAction === 'gmail'
                  ? 'Confirm Gmail Order Receipt'
                  : 'Confirm Save to Google Drive'}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setConfirmAction(null)}
                disabled={isRunningAction}
                className="w-8 h-8 border border-[#E4E4E7] text-[#52525B] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {confirmAction === 'gmail' ? (
              <p className="text-[13.5px] text-[#52525B] leading-relaxed">
                Send the Brand Studio order confirmation for{' '}
                <strong className="text-[#141414]">{order.id}</strong> via Gmail to{' '}
                <span className="font-mono text-[#141414]">
                  {order.shippingAddress.email}
                </span>{' '}
                with copy to{' '}
                <span className="font-mono text-[#141414]">{BRAND_SUPPORT_EMAIL}</span>?
              </p>
            ) : (
              <p className="text-[13.5px] text-[#52525B] leading-relaxed">
                Create and save{' '}
                <span className="font-mono text-[#141414]">
                  Brand-Studio-Invoice-{order.id}.html
                </span>{' '}
                in your Google Drive?
              </p>
            )}

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                disabled={isRunningAction}
                className="h-10 px-4 border border-[#E4E4E7] text-[#52525B] text-[11px] font-medium uppercase tracking-[0.14em] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteWorkspaceAction}
                disabled={isRunningAction}
                className="h-10 px-5 bg-[#0F3D2E] text-white text-[11px] font-medium uppercase tracking-[0.14em] hover:bg-[#16523F] inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isRunningAction && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
