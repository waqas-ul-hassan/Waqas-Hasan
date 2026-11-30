import { getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../../firebase-applet-config.json';
import {
  BRAND_SUPPORT_EMAIL,
  buildOrderEmailText,
  buildOrderInvoiceHtml,
  formatMoney,
  formatPaymentMethodLabel,
} from '../commerce/engine';
import type { OrderRecord } from '../commerce/types';

// Configured Google Workspace scopes (in sync with set_up_oauth)
export const SCOPES = [
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/drive.activity',
  'https://www.googleapis.com/auth/drive.activity.readonly',
  'https://www.googleapis.com/auth/drive.appdata',
  'https://www.googleapis.com/auth/drive.apps.readonly',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.install',
  'https://www.googleapis.com/auth/drive.meet.readonly',
  'https://www.googleapis.com/auth/drive.metadata',
  'https://www.googleapis.com/auth/drive.metadata.readonly',
  'https://www.googleapis.com/auth/drive.photos.readonly',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/drive.scripts',
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/spreadsheets.readonly',
] as const;

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

// 1. Customer Sign-In provider: ZERO restricted Drive/Sheets/Gmail scopes.
// Avoids triggering Google's sensitive/restricted scope verification screen for shoppers.
const basicCustomerProvider = new GoogleAuthProvider();
basicCustomerProvider.setCustomParameters({ prompt: 'select_account' });

// 2. Gmail-only provider: requests ONLY gmail.send when explicitly sending order emails via API.
const gmailSendProvider = new GoogleAuthProvider();
gmailSendProvider.addScope('https://www.googleapis.com/auth/gmail.send');
gmailSendProvider.setCustomParameters({ prompt: 'select_account' });

// 3. Full Workspace provider (Drive + Sheets + Gmail) for Admin Studio & Drive invoice backup.
const workspaceProvider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  workspaceProvider.addScope(scope);
}
workspaceProvider.setCustomParameters({ prompt: 'select_account' });

// Keep OAuth access tokens strictly in memory (never in localStorage/sessionStorage)
let isSigningIn = false;
let cachedGmailToken: string | null = null;
let cachedWorkspaceToken: string | null = null;

export interface GoogleSessionSnapshot {
  user: User | null;
  gmailToken: string | null;
  workspaceToken: string | null;
}

export function getGoogleSessionSnapshot(): GoogleSessionSnapshot {
  return {
    user: auth.currentUser,
    gmailToken: cachedGmailToken,
    workspaceToken: cachedWorkspaceToken,
  };
}

export function initGoogleSession(
  onChange: (snapshot: GoogleSessionSnapshot) => void
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (!user) {
      cachedGmailToken = null;
      cachedWorkspaceToken = null;
    } else if (!isSigningIn && !cachedGmailToken && !cachedWorkspaceToken) {
      // Preserve signed-in basic Firebase user while keeping OAuth tokens strictly in memory
    }
    onChange({
      user,
      gmailToken: cachedGmailToken,
      workspaceToken: cachedWorkspaceToken,
    });
  });
}

// Backwards-compatible listener for Workspace-only views (Admin Drive & Sheets)
export function initGoogleAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      const token = cachedWorkspaceToken ?? cachedGmailToken;
      if (token) {
        onAuthSuccess?.(user, token);
      } else if (!isSigningIn) {
        cachedWorkspaceToken = null;
        cachedGmailToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedWorkspaceToken = null;
      cachedGmailToken = null;
      onAuthFailure?.();
    }
  });
}

export function formatGoogleAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  const raw = err instanceof Error ? err.message : String(err ?? '');

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Google sign-in popup was closed. If Google showed "Access blocked (Error 403)", add your email under Google Cloud Console → Google Auth Platform → Audience → Test users (or click Publish App) for project boreal-complex-511611-d6.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.';
  }
  if (raw.toLowerCase().includes('access_denied')) {
    return 'Google blocked this account because the OAuth app is still in Testing mode. Add this email as a Test User or publish the app in Google Cloud Console (boreal-complex-511611-d6).';
  }
  return raw || 'Google sign-in could not be completed. Please try again.';
}

/**
 * Standard customer Google Sign-In (basic profile & email only, no restricted Drive/Sheets scopes).
 */
export async function signInCustomerWithGoogle(): Promise<{ user: User }> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, basicCustomerProvider);
    return { user: result.user };
  } finally {
    isSigningIn = false;
  }
}

/**
 * Connects Gmail (minimal gmail.send scope only) for automatic order confirmation emails.
 */
export async function connectGmailSender(): Promise<{
  user: User;
  accessToken: string;
}> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, gmailSendProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not retrieve Gmail send permission. Please try again.');
    }
    cachedGmailToken = credential.accessToken;
    return { user: result.user, accessToken: cachedGmailToken };
  } finally {
    isSigningIn = false;
  }
}

/**
 * Connects full Workspace access (Gmail + Drive + Sheets) for Admin Studio & Drive invoice backup.
 */
export async function signInWithGoogle(): Promise<{
  user: User;
  accessToken: string;
}> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, workspaceProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not retrieve Google access token. Please try signing in again.');
    }
    cachedWorkspaceToken = credential.accessToken;
    cachedGmailToken = credential.accessToken;
    return { user: result.user, accessToken: cachedWorkspaceToken };
  } finally {
    isSigningIn = false;
  }
}

export function getWorkspaceAccessToken(): string | null {
  return cachedWorkspaceToken;
}

export function getGmailAccessToken(): string | null {
  return cachedGmailToken ?? cachedWorkspaceToken;
}

export function getCurrentGoogleUser(): User | null {
  return auth.currentUser;
}

export async function signOutGoogle(): Promise<void> {
  cachedGmailToken = null;
  cachedWorkspaceToken = null;
  await auth.signOut();
}

// ── Gmail API: RFC 2822 UTF-8 MIME Builder & Sender ──────────────────────────

function encodeBase64UrlUtf8(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function buildOrderEmailMime(order: OrderRecord): {
  raw: string;
  recipients: string[];
  subject: string;
} {
  const clientEmail = order.shippingAddress.email.trim();
  const storeEmail = BRAND_SUPPORT_EMAIL;
  const includeCc = clientEmail.toLowerCase() !== storeEmail.toLowerCase();
  const recipients = includeCc ? [clientEmail, storeEmail] : [clientEmail];

  const subject = `Brand Studio Order Confirmation — ${order.id}`;
  const body = buildOrderEmailText(order);

  const headers = [
    `To: ${clientEmail}`,
    ...(includeCc ? [`Cc: ${storeEmail}`] : []),
    `Reply-To: ${storeEmail}`,
    `Subject: ${subject}`,
    `MIME-Version: 1.0`,
    `Content-Type: text/plain; charset="UTF-8"`,
    `Content-Transfer-Encoding: 8bit`,
  ];

  const mimeMessage = `${headers.join('\r\n')}\r\n\r\n${body}`;
  return {
    raw: encodeBase64UrlUtf8(mimeMessage),
    recipients,
    subject,
  };
}

export async function sendOrderConfirmationEmail(
  accessToken: string,
  order: OrderRecord
): Promise<{ messageId: string; recipients: string[] }> {
  const { raw, recipients } = buildOrderEmailMime(order);

  const response = await fetch(
    'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ raw }),
    }
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(
      `Gmail send failed (${response.status}): ${errText || response.statusText}`
    );
  }

  const data = (await response.json()) as { id?: string };
  return {
    messageId: data.id ?? 'sent',
    recipients,
  };
}

// ── Google Drive API: Save Invoice & Browse Product Photos ───────────────────

export interface DriveFileSummary {
  id: string;
  name: string;
  mimeType: string;
  webViewLink?: string;
  thumbnailLink?: string;
}

export async function saveOrderInvoiceToDrive(
  accessToken: string,
  order: OrderRecord
): Promise<{ fileId: string; webViewLink: string }> {
  const boundary = 'brand_studio_invoice_boundary';
  const metadata = {
    name: `Brand-Studio-Invoice-${order.id}.html`,
    mimeType: 'text/html',
    description: `Brand Studio Order Invoice ${order.id} (${BRAND_SUPPORT_EMAIL})`,
  };
  const htmlContent = buildOrderInvoiceHtml(order);

  const multipartBody = [
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    JSON.stringify(metadata),
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    '',
    htmlContent,
    `--${boundary}--`,
  ].join('\r\n');

  const response = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    }
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(
      `Google Drive upload failed (${response.status}): ${errText || response.statusText}`
    );
  }

  const data = (await response.json()) as { id: string; webViewLink?: string };
  return {
    fileId: data.id,
    webViewLink: data.webViewLink || `https://drive.google.com/file/d/${data.id}/view`,
  };
}

export async function listDriveImageFiles(
  accessToken: string,
  pageSize = 12
): Promise<DriveFileSummary[]> {
  const params = new URLSearchParams({
    q: "mimeType contains 'image/' and trashed = false",
    fields: 'files(id,name,mimeType,webViewLink,thumbnailLink)',
    pageSize: String(pageSize),
    orderBy: 'modifiedTime desc',
  });

  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(
      `Google Drive list failed (${response.status}): ${errText || response.statusText}`
    );
  }

  const data = (await response.json()) as { files?: DriveFileSummary[] };
  return data.files ?? [];
}

// ── Google Sheets API: Export Orders Register ────────────────────────────────

export async function exportOrdersToGoogleSheet(
  accessToken: string,
  orders: OrderRecord[]
): Promise<{ spreadsheetId: string; spreadsheetUrl: string; rowCount: number }> {
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: `Brand Studio Orders — ${new Date().toISOString().slice(0, 10)}`,
      },
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text().catch(() => '');
    throw new Error(
      `Google Sheets creation failed (${createRes.status}): ${errText || createRes.statusText}`
    );
  }

  const created = (await createRes.json()) as {
    spreadsheetId: string;
    spreadsheetUrl?: string;
    sheets?: { properties?: { title?: string } }[];
  };

  // Read the actual first tab title from spreadsheet metadata instead of hardcoding Sheet1
  const sheetTitle = created.sheets?.[0]?.properties?.title || 'Sheet1';
  const encodedRange = encodeURIComponent(`'${sheetTitle}'!A1`);

  const headerRow = [
    'Order ID',
    'Date',
    'Client Name',
    'Client Email',
    'Store Email',
    'Phone / WhatsApp',
    'Destination',
    'Ordered Suits',
    'Payment Method',
    'Total',
    'Email Sent',
  ];

  const dataRows = orders.map((order) => [
    order.id,
    new Date(order.createdAt).toLocaleString('en-US'),
    `${order.shippingAddress.firstName} ${order.shippingAddress.lastName}`.trim(),
    order.shippingAddress.email,
    BRAND_SUPPORT_EMAIL,
    order.shippingAddress.phone,
    `${order.shippingAddress.city}, ${order.shippingAddress.country}`,
    order.items
      .map((i) => `${i.title} (${i.size} × ${i.quantity})`)
      .join('; '),
    formatPaymentMethodLabel(order.paymentMethod),
    formatMoney(order.totalPkr, order.currency),
    order.emailSent ? 'Yes' : 'No',
  ]);

  const values = [headerRow, ...dataRows];

  const writeRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${created.spreadsheetId}/values/${encodedRange}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values }),
    }
  );

  if (!writeRes.ok) {
    const errText = await writeRes.text().catch(() => '');
    throw new Error(
      `Google Sheets write failed (${writeRes.status}): ${errText || writeRes.statusText}`
    );
  }

  return {
    spreadsheetId: created.spreadsheetId,
    spreadsheetUrl:
      created.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${created.spreadsheetId}/edit`,
    rowCount: dataRows.length,
  };
}
