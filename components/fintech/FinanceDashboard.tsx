"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Activity,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  BadgeCheck,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  CircleDollarSign,
  CreditCard,
  Eye,
  EyeOff,
  Fingerprint,
  Home,
  Landmark,
  LockKeyhole,
  Menu,
  MoreHorizontal,
  Plus,
  QrCode,
  ScanFace,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import styles from "./FinanceDashboard.module.css";

type Section = "overview" | "transfers" | "spending" | "cards" | "investing" | "credit" | "admin";
type TransferStatus = "Pending review" | "Approved" | "Rejected";
type TransferRequest = {
  id: string;
  recipient: string;
  bank: string;
  accountLastFour: string;
  amount: number;
  status: TransferStatus;
  createdAt: string;
};
type LedgerEntry = {
  id: string;
  description: string;
  reference: string;
  type: "Opening" | "Incoming" | "Payout";
  amount: number;
  status: "Settled" | "Pending" | "Approved" | "Rejected";
  date: string;
};

const navigation: { id: Section; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", icon: Home },
  { id: "transfers", label: "Bank transfers", icon: ArrowLeftRight },
  { id: "spending", label: "Spending", icon: Activity },
  { id: "cards", label: "Cards", icon: CreditCard },
  { id: "investing", label: "Investing", icon: TrendingUp },
  { id: "credit", label: "Credit health", icon: BadgeCheck },
  { id: "admin", label: "Admin console", icon: ShieldCheck },
];

const initialLedger: LedgerEntry[] = [
  { id: "LED-1004", description: "Opening demo balance", reference: "DEMO-OPEN", type: "Opening", amount: 25741.27, status: "Settled", date: "Jun 1, 2026" },
  { id: "LED-1003", description: "Payroll · Acme Co.", reference: "DEMO-IN-1042", type: "Incoming", amount: 3200, status: "Settled", date: "Today, 9:18 AM" },
  { id: "LED-1002", description: "Rent payment", reference: "DEMO-OUT-8041", type: "Payout", amount: -450, status: "Settled", date: "Today, 8:42 AM" },
  { id: "LED-1001", description: "Card settlement", reference: "DEMO-CARD-0128", type: "Payout", amount: -31.15, status: "Settled", date: "Today, 8:10 AM" },
];

const transactions = [
  { merchant: "Northstar Market", category: "Groceries", date: "Today, 10:42 AM", amount: -68.42, icon: "N", tone: "green" },
  { merchant: "Studio June", category: "Lifestyle", date: "Today, 9:18 AM", amount: -42.0, icon: "S", tone: "peach" },
  { merchant: "Salary · Acme Co.", category: "Income", date: "Yesterday", amount: 3200.0, icon: "A", tone: "blue" },
  { merchant: "Metro Transit", category: "Transport", date: "Yesterday", amount: -12.5, icon: "M", tone: "yellow" },
  { merchant: "Good Ground Coffee", category: "Food & drink", date: "Jun 10, 2026", amount: -8.75, icon: "G", tone: "lavender" },
];

const chartPaths: Record<string, string> = {
  "7D": "M0 104 C28 98 37 74 64 81 S105 101 132 72 S171 83 198 55 S238 67 266 42 S305 60 334 30 S374 45 400 12",
  "30D": "M0 94 C26 82 35 99 62 70 S100 82 127 62 S163 73 193 42 S230 64 257 48 S298 57 322 28 S366 37 400 14",
  "90D": "M0 102 C31 91 41 80 67 87 S105 60 133 74 S169 47 197 61 S232 39 260 48 S299 21 326 35 S370 18 400 10",
};

const sampleAssets: { ticker: string; name: string; value: number; change: string; color: string }[] = [
  { ticker: "VOO", name: "US large-cap ETF", value: 4620, change: "+3.1%", color: "#e4f2e9" },
  { ticker: "VXUS", name: "International stocks", value: 2800.33, change: "+1.4%", color: "#e6eef7" },
  { ticker: "BND", name: "Total bond market", value: 2460, change: "+0.8%", color: "#fff1dc" },
  { ticker: "CASH", name: "Cash allocation", value: 1960.5, change: "0.0%", color: "#f4e8f4" },
];

function base64UrlToUint8Array(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (value.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function uint8ArrayToBase64Url(value: ArrayBuffer | Uint8Array): string {
  const bytes = value instanceof Uint8Array ? value : new Uint8Array(value);
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function cryptoRandomSuffix(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  }
  return Math.random().toString(36).slice(2, 14);
}

function money(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);
}

function TransactionTable({ query = "" }: { query?: string }) {
  const filtered = transactions.filter((transaction) =>
    `${transaction.merchant} ${transaction.category}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className={styles.tableWrap}>
      <table className={styles.transactionTable}>
        <thead>
          <tr><th scope="col">Merchant</th><th scope="col">Category</th><th scope="col">Date</th><th scope="col">Amount</th></tr>
        </thead>
        <tbody>
          {filtered.map((transaction) => (
            <tr key={transaction.merchant}>
              <td>
                <span className={`${styles.merchantMark} ${styles[transaction.tone]}`} aria-hidden="true">{transaction.icon}</span>
                <span className={styles.merchantName}>{transaction.merchant}</span>
              </td>
              <td><span className={styles.category}>{transaction.category}</span></td>
              <td className={styles.transactionDate}>{transaction.date}</td>
              <td className={transaction.amount > 0 ? styles.positive : styles.transactionAmount}>
                {transaction.amount > 0 ? "+" : "−"}{money(Math.abs(transaction.amount))}
              </td>
            </tr>
          ))}
          {filtered.length === 0 && <tr><td className={styles.emptyRow} colSpan={4}>No matching demo transactions.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

export default function FinanceDashboard() {
  const [section, setSection] = useState<Section>("overview");
  const [showBalances, setShowBalances] = useState(true);
  const [range, setRange] = useState("30D");
  const [transferOpen, setTransferOpen] = useState(false);
  const [recipient, setRecipient] = useState("Alex Morgan");
  const [amount, setAmount] = useState("125.00");
  const [bankName, setBankName] = useState("North Bank Demo");
  const [accountLastFour, setAccountLastFour] = useState("4829");
  const [availableFunds, setAvailableFunds] = useState(28460.12);
  const [transferQueue, setTransferQueue] = useState<TransferRequest[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState(initialLedger);
  const [frozen, setFrozen] = useState(false);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [customerName, setCustomerName] = useState("Alex Morgan");
  const [customerEmail, setCustomerEmail] = useState("alex@example.demo");
  const [customerPassword, setCustomerPassword] = useState("");
  const [accountReference, setAccountReference] = useState("ATL-4829-DEMO");
  const [accountCreated, setAccountCreated] = useState(true);
  const [sessionToken, setSessionToken] = useState("");
  const [country, setCountry] = useState("NG");
  const [currency, setCurrency] = useState("NGN");
  const atlasApiUrl = process.env.NEXT_PUBLIC_ATLAS_API_URL ?? "http://127.0.0.1:4001";
  const [securityOpen, setSecurityOpen] = useState(false);
  const [faceOpen, setFaceOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [passkeyStatus, setPasskeyStatus] = useState("Not enrolled");
  const [faceStatus, setFaceStatus] = useState("Not captured");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [qrIntentId, setQrIntentId] = useState("");
  const [qrAmount, setQrAmount] = useState("25.00");
  const faceVideoRef = useRef<HTMLVideoElement>(null);
  const faceStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    try {
      const savedAccount = window.localStorage.getItem("atlas-demo-account");
      const savedFunds = window.localStorage.getItem("atlas-demo-funds");
      if (savedAccount) {
        const account = JSON.parse(savedAccount) as { name?: string; email?: string; reference?: string; country?: string; currency?: string };
        if (account.name) setCustomerName(account.name);
        if (account.email) setCustomerEmail(account.email);
        if (account.reference) setAccountReference(account.reference);
        if (account.country) setCountry(account.country);
        if (account.currency) setCurrency(account.currency);
      }
      const savedSession = window.localStorage.getItem("atlas-demo-session");
      if (savedSession) setSessionToken(savedSession);
      if (savedFunds) {
        const funds = Number(savedFunds);
        if (Number.isFinite(funds) && funds >= 0) setAvailableFunds(funds);
      }
    } catch {
      setNotice("Browser storage was unavailable; this account will remain in memory only.");
    }
  }, []);

  useEffect(() => {
    if (!faceOpen) {
      faceStreamRef.current?.getTracks().forEach((track) => track.stop());
      faceStreamRef.current = null;
      return;
    }
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: "user" }, audio: false })
      .then((stream) => {
        faceStreamRef.current = stream;
        if (faceVideoRef.current) {
          faceVideoRef.current.srcObject = stream;
          void faceVideoRef.current.play();
        }
      })
      .catch(() => setFaceStatus("Camera unavailable"));
    return () => {
      faceStreamRef.current?.getTracks().forEach((track) => track.stop());
      faceStreamRef.current = null;
    };
  }, [faceOpen]);

  async function enrollPasskey() {
    if (!sessionToken) {
      setNotice("Create or connect a demo account before enrolling a passkey.");
      return;
    }
    if (!window.PublicKeyCredential || !navigator.credentials) {
      setNotice("This browser or device does not support passkeys.");
      return;
    }
    try {
      const optionsResponse = await fetch(`${atlasApiUrl}/api/atlas/security/passkey/register/options`, {
        method: "POST",
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      const optionsPayload = await optionsResponse.json() as { success: boolean; data: Record<string, unknown> };
      if (!optionsResponse.ok || !optionsPayload.success) throw new Error("PASSKEY_OPTIONS_FAILED");
      const options = optionsPayload.data as {
        challenge: string;
        rp: { name: string; id: string };
        user: { id: string; name: string; displayName: string };
        pubKeyCredParams: PublicKeyCredentialParameters[];
        timeout?: number;
        attestation?: AttestationConveyancePreference;
        excludeCredentials?: PublicKeyCredentialDescriptor[];
      };
      const credential = await navigator.credentials.create({
        publicKey: {
          ...options,
          challenge: base64UrlToUint8Array(options.challenge),
          user: {
            ...options.user,
            id: base64UrlToUint8Array(options.user.id),
          },
          excludeCredentials: options.excludeCredentials?.map((item) => ({
            ...item,
            id: base64UrlToUint8Array(item.id as unknown as string),
          })),
        },
      }) as PublicKeyCredential | null;
      if (!credential) throw new Error("PASSKEY_CANCELLED");
      const response = credential.response as AuthenticatorAttestationResponse;
      const verificationResponse = {
        id: credential.id,
        rawId: uint8ArrayToBase64Url(credential.rawId),
        type: credential.type,
        response: {
          attestationObject: uint8ArrayToBase64Url(response.attestationObject),
          clientDataJSON: uint8ArrayToBase64Url(response.clientDataJSON),
          transports: typeof response.getTransports === "function" ? response.getTransports() : undefined,
        },
        clientExtensionResults: credential.getClientExtensionResults(),
      };
      const verifyResponse = await fetch(`${atlasApiUrl}/api/atlas/security/passkey/register/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${sessionToken}` },
        body: JSON.stringify(verificationResponse),
      });
      const verifyPayload = await verifyResponse.json() as { success: boolean };
      if (!verifyResponse.ok || !verifyPayload.success) throw new Error("PASSKEY_VERIFY_FAILED");
      setPasskeyStatus("Fingerprint/passkey enrolled");
      setNotice("Passkey verified with this device. No fingerprint image is sent to Atlas.");
    } catch (error) {
      setPasskeyStatus("Enrollment canceled or unavailable");
      setNotice(error instanceof Error && error.name === "NotAllowedError" ? "Passkey confirmation was canceled." : "Passkey enrollment could not be completed.");
    }
  }

  async function captureFace() {
    const video = faceVideoRef.current;
    if (!video || video.readyState < 2) {
      setFaceStatus("Camera is not ready");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageData = canvas.toDataURL("image/jpeg", 0.72);
    if (!sessionToken) {
      setFaceStatus("Captured locally; account required");
      return;
    }
    try {
      const response = await fetch(`${atlasApiUrl}/api/atlas/security/face/capture`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${sessionToken}` },
        body: JSON.stringify({ imageData }),
      });
      const payload = await response.json() as { success: boolean };
      if (!response.ok || !payload.success) throw new Error("FACE_CAPTURE_FAILED");
      setFaceStatus("Face captured locally");
      setNotice("Face image was not stored by the server. Production liveness verification requires a compliant provider.");
    } catch {
      setFaceStatus("Capture failed");
    }
  }

  async function createQrPayment() {
    const numericAmount = Number(qrAmount);
    if (!sessionToken || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setNotice("Create a demo account and enter a positive QR amount.");
      return;
    }
    try {
      const response = await fetch(`${atlasApiUrl}/api/atlas/qr/intents`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${sessionToken}` },
        body: JSON.stringify({ merchantName: "Atlas Demo Merchant", amountMinor: Math.round(numericAmount * 100) }),
      });
      const payload = await response.json() as { success: boolean; data?: { id: string; qrDataUrl: string } };
      if (!response.ok || !payload.success || !payload.data) throw new Error("QR_FAILED");
      setQrIntentId(payload.data.id);
      setQrDataUrl(payload.data.qrDataUrl);
    } catch {
      setNotice("QR payment intent could not be created.");
    }
  }

  async function payQrIntent() {
    if (!sessionToken || !qrIntentId) return;
    try {
      const response = await fetch(`${atlasApiUrl}/api/atlas/qr/intents/${qrIntentId}/pay`, {
        method: "POST",
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      const payload = await response.json() as { success: boolean };
      if (!response.ok || !payload.success) throw new Error("QR_PAY_FAILED");
      setNotice("Sandbox QR payment completed. No real merchant was paid.");
    } catch {
      setNotice("QR sandbox payment failed or was already paid.");
    }
  }

  const displayMoney = (value: number) => showBalances ? money(value) : "••••••";

  async function simulateTransfer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!recipient.trim() || !/^\d{4}$/.test(accountLastFour) || !Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > availableFunds) {
      setNotice("Check the recipient, four-digit demo account suffix, and amount available.");
      return;
    }
    const requestId = `DEMO-PAY-${Date.now().toString().slice(-6)}`;
    const request: TransferRequest = {
      id: requestId,
      recipient: recipient.trim(),
      bank: bankName,
      accountLastFour,
      amount: numericAmount,
      status: "Pending review",
      createdAt: "Just now",
    };
    if (sessionToken) {
      try {
        const response = await fetch(`${atlasApiUrl}/api/atlas/payouts`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${sessionToken}`,
            "Idempotency-Key": `payout-${Date.now()}-${cryptoRandomSuffix()}`,
          },
          body: JSON.stringify({
            recipientName: recipient.trim(),
            bankName,
            destinationAccountLastFour: accountLastFour,
            amountMinor: Math.round(numericAmount * 100),
          }),
        });
        const payload = await response.json() as { success: boolean; data?: { id: string; reference: string; status: TransferStatus } };
        if (!response.ok || !payload.success) throw new Error("SERVER_PAYOUT_FAILED");
        setNotice(`Server payout ${payload.data?.reference ?? "request"} queued. No real money moved.`);
        setTransferOpen(false);
        setTransferQueue((current) => [request, ...current]);
        setLedgerEntries((current) => [{
          id: payload.data?.id ?? request.id,
          description: `Payout to ${bankName}`,
          reference: payload.data?.reference ?? request.id,
          type: "Payout",
          amount: -numericAmount,
          status: "Pending",
          date: "Just now",
        }, ...current]);
        setAvailableFunds((current) => current - numericAmount);
        return;
      } catch {
        setNotice("Atlas API unavailable. The payout remains a local demo request only.");
      }
    }

    setTransferQueue((current) => [request, ...current]);
    setLedgerEntries((current) => [{
      id: requestId,
      description: `Payout to ${bankName}`,
      reference: requestId,
      type: "Payout",
      amount: -numericAmount,
      status: "Pending",
      date: "Just now",
    }, ...current]);
    setAvailableFunds((current) => {
      const nextFunds = current - numericAmount;
      try { window.localStorage.setItem("atlas-demo-funds", String(nextFunds)); } catch {}
      return nextFunds;
    });
    setNotice(`Demo payout of ${money(numericAmount)} queued for admin review. No money moved.`);
    setTransferOpen(false);
  }

  async function createDemoAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!customerName.trim() || !customerEmail.trim()) {
      setNotice("Enter a sample name and email for the demo account.");
      return;
    }
    const suffix = Math.floor(1000 + Math.random() * 9000);
    setCustomerName(customerName.trim());
    setCustomerEmail(customerEmail.trim());
    const reference = `ATL-${suffix}-DEMO`;
    setAccountReference(reference);
    setAccountCreated(true);
    try {
      window.localStorage.setItem("atlas-demo-account", JSON.stringify({ name: customerName.trim(), email: customerEmail.trim(), reference }));
    } catch {
      // The UI remains usable when browser storage is blocked.
    }
    if (!sessionToken) {
      try {
        const response = await fetch(`${atlasApiUrl}/api/atlas/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: customerName.trim(),
            email: customerEmail.trim(),
            password: customerPassword,
            country,
            currency,
          }),
        });
        const payload = await response.json() as {
          success: boolean;
          data?: { sessionToken: string; account: { accountReference: string; balanceMinor: number } };
        };
        if (response.ok && payload.success && payload.data) {
          setSessionToken(payload.data.sessionToken);
          setAccountReference(payload.data.account.accountReference);
          window.localStorage.setItem("atlas-demo-session", payload.data.sessionToken);
          setAvailableFunds(payload.data.account.balanceMinor / 100);
          setNotice(`Server-backed demo account ${payload.data.account.accountReference} created. No real account or money exists.`);
        } else {
          setNotice(`Local demo account ${reference} created. Atlas API did not accept the registration.`);
        }
      } catch {
        setNotice(`Local demo account ${reference} created. Atlas API is unavailable.`);
      }
    }

    setAccountOpen(false);
  }

  async function simulateIncomingFunds() {
    const incomingAmount = 1250;
    const entryId = `DEMO-IN-${Date.now().toString().slice(-6)}`;
    setAvailableFunds((current) => {
      const nextFunds = current + incomingAmount;
      try { window.localStorage.setItem("atlas-demo-funds", String(nextFunds)); } catch {}
      return nextFunds;
    });

    if (sessionToken) {
      try {
        const response = await fetch(`${atlasApiUrl}/api/atlas/sandbox/deposit`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${sessionToken}`,
            "Idempotency-Key": `deposit-${Date.now()}-${cryptoRandomSuffix()}`,
          },
          body: JSON.stringify({ amountMinor: 125000 }),
        });
        const payload = await response.json() as { success: boolean; data?: { account: { balanceMinor: number } } };
        if (response.ok && payload.success && payload.data) {
          setAvailableFunds(payload.data.account.balanceMinor / 100);
        }
      } catch {
        setNotice("Incoming funds remained local because the Atlas API was unavailable.");
      }
    }
    setLedgerEntries((current) => [{
      id: entryId,
      description: "Simulated customer funding",
      reference: entryId,
      type: "Incoming",
      amount: incomingAmount,
      status: "Settled",
      date: "Just now",
    }, ...current]);
    setNotice("$1,250.00 in sample funds added to this browser's demo ledger only.");
  }

  function reviewTransfer(request: TransferRequest, status: Exclude<TransferStatus, "Pending review">) {
    if (request.status !== "Pending review") return;
    setTransferQueue((current) => current.map((item) => item.id === request.id ? { ...item, status } : item));
    setLedgerEntries((current) => current.map((entry) => entry.id === request.id
      ? { ...entry, status, amount: status === "Rejected" ? 0 : entry.amount }
      : entry));
    if (status === "Rejected") setAvailableFunds((current) => {
      const nextFunds = current + request.amount;
      try { window.localStorage.setItem("atlas-demo-funds", String(nextFunds)); } catch {}
      return nextFunds;
    });
    setNotice(status === "Approved"
      ? "Demo payout approved in local preview. It was not sent to a bank."
      : "Demo payout rejected; its reserved sample balance was released.");
  }

  const pendingTotal = transferQueue
    .filter((request) => request.status === "Pending review")
    .reduce((total, request) => total + request.amount, 0);
  const inboundTotal = ledgerEntries
    .filter((entry) => entry.type === "Incoming")
    .reduce((total, entry) => total + entry.amount, 0);

  const activeItem = navigation.find((item) => item.id === section);
  const title = section === "overview" ? "Your money, at a glance" : activeItem?.label ?? "Overview";

  return (
    <div className={styles.appShell}>
      <aside className={`${styles.sidebar} ${mobileNavOpen ? styles.sidebarOpen : ""}`}>
        <a className={styles.brand} href="#main" aria-label="Atlas home">
          <span className={styles.brandMark}><CircleDollarSign size={23} strokeWidth={2.2} /></span>
          <span>atlas<span className={styles.brandDot}>.</span></span>
        </a>

        <div className={styles.profileLabel}>DEMO WORKSPACE</div>
        <nav className={styles.nav} aria-label="Main navigation">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`${styles.navItem} ${section === id ? styles.navActive : ""}`}
              aria-current={section === id ? "page" : undefined}
              onClick={() => { setSection(id); setMobileNavOpen(false); }}
            >
              <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
              {id === "credit" && <span className={styles.navNew}>NEW</span>}
              {id === "admin" && <span className={styles.navNew}>DEMO</span>}
            </button>
          ))}
        </nav>

        <div className={styles.sidebarSpacer} />
        <div className={styles.securityNote}>
          <span className={styles.securityIcon}><ShieldCheck size={18} /></span>
          <div><strong>Demo environment</strong><span>No bank data connected</span></div>
          <LockKeyhole size={15} className={styles.lockIcon} aria-hidden="true" />
        </div>
        <button className={styles.profileButton} type="button" onClick={() => setAccountOpen(true)}>
          <span className={styles.avatar}>{customerName.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</span>
          <span className={styles.profileText}><strong>{customerName}</strong><span>{accountCreated ? accountReference : "Create demo account"}</span></span>
          <MoreHorizontal size={19} aria-hidden="true" />
        </button>
      </aside>

      <div className={styles.mainColumn}>
        <header className={styles.topbar}>
          <button className={styles.mobileMenuButton} type="button" aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"} onClick={() => setMobileNavOpen((open) => !open)}>
            {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className={styles.mobileBrand}>atlas<span>.</span></div>
          <div className={styles.breadcrumb}><span>Workspace</span><span className={styles.breadcrumbSlash}>/</span><strong>{activeItem?.label}</strong></div>
          <div className={styles.topbarActions}>
            <label className={styles.searchBox}>
              <Search size={16} aria-hidden="true" />
              <input aria-label="Search transactions" placeholder="Search transactions" value={query} onChange={(event) => setQuery(event.target.value)} />
              <kbd>⌘ K</kbd>
            </label>
            <button className={styles.iconButton} type="button" aria-label="Notifications" onClick={() => setNotice("You are all caught up in this demo.")}><Bell size={18} /><span className={styles.notificationDot} /></button>
            <span className={styles.topbarDivider} />
            <span className={styles.demoBadge}><span />DEMO MODE</span>
          </div>
        </header>

        <main id="main" className={styles.content}>
          <div className={styles.demoBanner} role="note">
            <ShieldCheck size={16} aria-hidden="true" />
            <span><strong>Prototype only.</strong> Sample data and simulated actions. No real accounts or money are connected.</span>
            <button type="button" onClick={() => setNotice("Security note: this static prototype does not collect credentials or connect to financial providers.")}>How this demo works</button>
          </div>

          <div className={styles.pageHeading}>
            <div><p className={styles.eyebrow}>MONDAY, JUNE 15</p><h1>{title}</h1><p className={styles.headingSub}>{section === "overview" ? "A clearer picture of where you stand." : "Explore your sample financial snapshot."}</p></div>
            <div className={styles.headingButtons}>
              <button className={styles.secondaryButton} type="button" onClick={() => setSecurityOpen(true)}>
                <Fingerprint size={16} />Security & QR
              </button>
              <button className={styles.secondaryButton} type="button" onClick={() => setAccountOpen(true)}>
                <UserPlus size={16} />Create account
              </button>
              <button className={styles.secondaryButton} type="button" onClick={() => setShowBalances((visible) => !visible)} aria-pressed={!showBalances}>
                {showBalances ? <EyeOff size={16} /> : <Eye size={16} />}{showBalances ? "Hide balances" : "Show balances"}
              </button>
              <button className={styles.primaryButton} type="button" onClick={() => setTransferOpen(true)}><ArrowLeftRight size={16} />New payout</button>
            </div>
          </div>

          {section === "overview" && (
            <>
              <section className={styles.walletHero} aria-label="Wallet balance">
                <div className={styles.walletHeroTop}>
                  <div><span>Available balance</span><button type="button" aria-label={showBalances ? "Hide available balance" : "Show available balance"} onClick={() => setShowBalances((visible) => !visible)}>{showBalances ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
                  <button type="button" aria-label="Wallet options" onClick={() => setNotice("Wallet settings are part of the demo only.")}><MoreHorizontal size={18} /></button>
                </div>
                <strong>{displayMoney(availableFunds)}</strong>
                <div className={styles.walletHeroActions}>
                  <button type="button" onClick={() => setSection("admin")}><ArrowDownLeft size={17} /><span>Add money</span></button>
                  <button type="button" onClick={() => setTransferOpen(true)}><ArrowUpRight size={17} /><span>Send money</span></button>
                  <button type="button" onClick={() => setQrOpen(true)}><QrCode size={17} /><span>QR pay</span></button>
                  <button type="button" onClick={() => setSecurityOpen(true)}><ShieldCheck size={17} /><span>Security</span></button>
                </div>
              </section>

              <section className={styles.serviceGrid} aria-label="Wallet services">
                <button type="button" onClick={() => setSection("transfers")}><span className={styles.serviceIcon}><ArrowLeftRight size={19} /></span><strong>Transfer</strong></button>
                <button type="button" onClick={() => setQrOpen(true)}><span className={styles.serviceIcon}><QrCode size={19} /></span><strong>QR pay</strong></button>
                <button type="button" onClick={() => setSection("cards")}><span className={styles.serviceIcon}><CreditCard size={19} /></span><strong>Cards</strong></button>
                <button type="button" onClick={() => setNotice("Airtime and bill payments are not enabled in this demo.")}><span className={styles.serviceIcon}><Plus size={19} /></span><strong>Airtime</strong></button>
                <button type="button" onClick={() => setNotice("Data purchases are not enabled in this demo.")}><span className={styles.serviceIcon}><Landmark size={19} /></span><strong>Bills</strong></button>
                <button type="button" onClick={() => setSection("investing")}><span className={styles.serviceIcon}><TrendingUp size={19} /></span><strong>Invest</strong></button>
              </section>

              <section className={styles.balanceGrid} aria-label="Account summary">
                <article className={`${styles.balanceCard} ${styles.balancePrimary}`}>
                  <div className={styles.balanceHeader}><span>Total balance</span><button type="button" aria-label="Balance options" onClick={() => setNotice("Balance options are not connected in this demo.")}><MoreHorizontal size={19} /></button></div>
                  <strong className={styles.balanceAmount}>{displayMoney(availableFunds)}</strong>
                  <div className={styles.balanceFoot}><span className={styles.trendPill}><TrendingUp size={13} /> 4.8%</span><span>vs. last month</span></div>
                  <span className={styles.balanceOrb} aria-hidden="true" />
                </article>
                <article className={styles.balanceCard}>
                  <div className={styles.balanceHeader}><span>Income this month</span><span className={styles.statIcon}><ArrowDownLeft size={17} /></span></div>
                  <strong className={styles.balanceAmount}>{displayMoney(6240)}</strong>
                  <div className={styles.balanceFoot}><span className={styles.positiveText}><TrendingUp size={13} /> 8.2%</span><span>vs. last month</span></div>
                  <div className={styles.miniBars} aria-label="Income trend increasing">
                    {[38, 52, 45, 70, 56, 83, 66, 94, 72, 100, 84, 100].map((height, index) => <span key={index} style={{ height: `${height}%` }} />)}
                  </div>
                </article>
                <article className={styles.balanceCard}>
                  <div className={styles.balanceHeader}><span>Invested</span><span className={`${styles.statIcon} ${styles.investIcon}`}><BriefcaseBusiness size={16} /></span></div>
                  <strong className={styles.balanceAmount}>{displayMoney(12840.83)}</strong>
                  <div className={styles.balanceFoot}><span className={styles.positiveText}><TrendingUp size={13} /> 2.4%</span><span>total return</span></div>
                  <div className={styles.investMiniLine} aria-hidden="true"><svg viewBox="0 0 160 42" preserveAspectRatio="none"><path d="M0 34 C15 30 17 20 33 23 S51 33 67 19 S84 26 99 15 S120 23 133 9 S148 14 160 3" /></svg></div>
                </article>
              </section>

              <section className={styles.overviewGrid}>
                <article className={`${styles.panel} ${styles.spendingPanel}`}>
                  <div className={styles.panelHeading}>
                    <div><p className={styles.panelKicker}>CASH FLOW</p><h2>Spending overview</h2></div>
                    <div className={styles.rangeGroup} aria-label="Chart date range">
                      {["7D", "30D", "90D"].map((option) => <button key={option} type="button" aria-pressed={range === option} className={range === option ? styles.rangeActive : ""} onClick={() => setRange(option)}>{option}</button>)}
                    </div>
                  </div>
                  <div className={styles.chartTotals}><strong>{displayMoney(2384.65)}</strong><span className={styles.chartComparison}><TrendingDown size={14} /> 6.3% <span>less than last month</span></span></div>
                  <div className={styles.chart}>
                    <div className={styles.chartAxis} aria-hidden="true"><span>$4k</span><span>$3k</span><span>$2k</span><span>$1k</span><span>$0</span></div>
                    <svg className={styles.chartSvg} viewBox="0 0 400 124" preserveAspectRatio="none" role="img" aria-label={`Sample spending trend over ${range}`}>
                      <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#26936c" stopOpacity=".18" /><stop offset="100%" stopColor="#26936c" stopOpacity="0" /></linearGradient></defs>
                      {[20, 45, 70, 95, 120].map((y) => <line key={y} x1="0" x2="400" y1={y} y2={y} className={styles.chartGridLine} />)}
                      <path d={`${chartPaths[range]} L400 124 L0 124 Z`} fill="url(#chartFill)" />
                      <path d={chartPaths[range]} className={styles.chartLine} />
                      <circle cx="400" cy={range === "7D" ? 12 : range === "30D" ? 14 : 10} r="4" className={styles.chartDot} />
                    </svg>
                  </div>
                  <div className={styles.chartLabels}><span>Jun 1</span><span>Jun 7</span><span>Jun 14</span><span>Jun 21</span><span>Jun 30</span></div>
                </article>

                <article className={`${styles.panel} ${styles.budgetPanel}`}>
                  <div className={styles.panelHeading}><div><p className={styles.panelKicker}>MONTHLY PLAN</p><h2>Budget pulse</h2></div><button className={styles.moreButton} type="button" aria-label="Budget options" onClick={() => setNotice("Budget settings are sample-only in this demo.")}><MoreHorizontal size={19} /></button></div>
                  <div className={styles.budgetValue}><strong>{displayMoney(2384.65)}</strong><span>of {displayMoney(3600)}</span></div>
                  <div className={styles.progressTrack} role="progressbar" aria-label="Monthly budget used" aria-valuenow={66} aria-valuemin={0} aria-valuemax={100}><span /></div>
                  <div className={styles.budgetMeta}><span>66% used</span><strong>$1,215.35 left</strong></div>
                  <div className={styles.budgetDivider} />
                  <div className={styles.budgetCategories}>
                    <div><span className={`${styles.categoryDot} ${styles.dotGreen}`} /><span>Essentials</span><strong>$1,420</strong></div>
                    <div><span className={`${styles.categoryDot} ${styles.dotYellow}`} /><span>Lifestyle</span><strong>$642</strong></div>
                    <div><span className={`${styles.categoryDot} ${styles.dotCoral}`} /><span>Food & drink</span><strong>$322</strong></div>
                  </div>
                  <button type="button" className={styles.textButton} onClick={() => setSection("spending")}>View spending details <ArrowUpRight size={14} /></button>
                </article>
              </section>

              <section className={styles.lowerGrid}>
                <article className={`${styles.panel} ${styles.transactionsPanel}`}>
                  <div className={styles.panelHeading}><div><p className={styles.panelKicker}>LATEST ACTIVITY</p><h2>Recent transactions</h2></div><button type="button" className={styles.textButton} onClick={() => setSection("spending")}>View all <ArrowUpRight size={14} /></button></div>
                  <TransactionTable query={query} />
                </article>
                <aside className={styles.sideStack}>
                  <article className={`${styles.panel} ${styles.cardPanel}`}>
                    <div className={styles.panelHeading}><div><p className={styles.panelKicker}>DAILY CARD</p><h2>Everyday card</h2></div><button className={styles.moreButton} type="button" aria-label="Card options" onClick={() => setSection("cards")}><MoreHorizontal size={19} /></button></div>
                    <div className={styles.bankCard}>
                      <div className={styles.bankCardTop}><CircleDollarSign size={22} /><span>atlas</span><span className={styles.cardContactless}>)))</span></div>
                      <div className={styles.cardNumber}>•••• &nbsp;•••• &nbsp;•••• &nbsp; 4829</div>
                      <div className={styles.bankCardBottom}><span>{customerName.toUpperCase()}</span><span>VISA</span></div>
                    </div>
                    <div className={styles.cardActions}>
                      <button type="button" onClick={() => { setFrozen((value) => !value); setNotice(frozen ? "Demo card unfrozen locally." : "Demo card frozen locally. No real card is connected."); }}>
                        <LockKeyhole size={15} />{frozen ? "Unfreeze" : "Freeze card"}
                      </button>
                      <button type="button" onClick={() => setNotice("Card details are masked in this demo.")}><Eye size={15} />Details</button>
                    </div>
                  </article>
                  <article className={`${styles.insightPanel}`}>
                    <div className={styles.insightIcon}><Sparkles size={17} /></div>
                    <p className={styles.panelKicker}>SAMPLE INSIGHT</p>
                    <h2>Your subscriptions are up 12% this month.</h2>
                    <p>Two recurring charges changed. Review them to keep your plan on track.</p>
                    <button type="button" className={styles.insightLink} onClick={() => setSection("spending")}>Review spending <ArrowUpRight size={14} /></button>
                  </article>
                </aside>
              </section>
            </>
          )}

          {section === "transfers" && (
            <section className={styles.sectionWorkspace}>
              <div className={styles.demoWarning} role="note"><ShieldCheck size={17} /><span><strong>Demo payout queue.</strong> Requests reserve sample funds and appear for admin review; nothing is sent to a bank.</span></div>
              <article className={styles.panel}>
                <div className={styles.panelHeading}><div><p className={styles.panelKicker}>PAYOUT HISTORY</p><h2>Bank transfer requests</h2></div><button className={styles.primaryButton} type="button" onClick={() => setTransferOpen(true)}><ArrowLeftRight size={15} />New payout</button></div>
                {transferQueue.length === 0 ? <p className={styles.emptyState}>No payout requests yet. Create a demo payout to see its review status here.</p> : (
                  <div className={styles.tableWrap}>
                    <table className={styles.ledgerTable}>
                      <thead><tr><th scope="col">Recipient</th><th scope="col">Destination</th><th scope="col">Requested</th><th scope="col">Status</th><th scope="col">Amount</th></tr></thead>
                      <tbody>{transferQueue.map((request) => <tr key={request.id}><td><strong>{request.recipient}</strong><small>{request.id}</small></td><td>{request.bank}<small>Account ending {request.accountLastFour}</small></td><td>{request.createdAt}</td><td><span className={`${styles.statusPill} ${request.status === "Pending review" ? styles.statusPending : request.status === "Rejected" ? styles.statusRejected : styles.statusSettled}`}>{request.status}</span></td><td className={styles.transactionAmount}>{money(request.amount)}</td></tr>)}</tbody>
                    </table>
                  </div>
                )}
              </article>
              <article className={styles.panel}><p className={styles.panelKicker}>PAYOUT FLOW</p><h2 className={styles.subsectionTitle}>From request to review</h2><div className={styles.flowSteps}><div><span>01</span><strong>Customer requests payout</strong><small>Bank name, recipient and demo account suffix</small></div><div><span>02</span><strong>Funds are reserved</strong><small>Available sample balance is reduced</small></div><div><span>03</span><strong>Admin reviews the request</strong><small>Approval states are simulated in this browser</small></div></div></article>
            </section>
          )}

          {section === "admin" && (
            <section className={styles.sectionWorkspace}>
              <div className={styles.adminWarning} role="note"><ShieldCheck size={17} /><span><strong>Admin preview, not access control.</strong> This demo has no login or roles. Never use this client-side screen to manage real funds.</span></div>
              <div className={styles.balanceGrid}>
                <article className={`${styles.balanceCard} ${styles.balancePrimary}`}><div className={styles.balanceHeader}><span>Available demo funds</span><Wallet size={17} /></div><strong className={styles.balanceAmount}>{displayMoney(availableFunds)}</strong><div className={styles.balanceFoot}><span>After pending payout holds</span></div></article>
                <article className={styles.balanceCard}><div className={styles.balanceHeader}><span>Pending payout review</span><span className={styles.statIcon}><ArrowLeftRight size={16} /></span></div><strong className={styles.balanceAmount}>{displayMoney(pendingTotal)}</strong><div className={styles.balanceFoot}><span>{transferQueue.filter((request) => request.status === "Pending review").length} requests waiting</span></div></article>
                <article className={styles.balanceCard}><div className={styles.balanceHeader}><span>Incoming ledger entries</span><span className={styles.statIcon}><ArrowDownLeft size={16} /></span></div><strong className={styles.balanceAmount}>{displayMoney(inboundTotal)}</strong><div className={styles.balanceFoot}><span>Sample funds only</span></div></article>
              </div>
              <article className={styles.panel}>
                <div className={styles.panelHeading}><div><p className={styles.panelKicker}>DEMO LEDGER</p><h2>Funds activity</h2></div><button className={styles.secondaryButton} type="button" onClick={simulateIncomingFunds}><Plus size={15} />Simulate incoming $1,250</button></div>
                <p className={styles.panelNote}>Browser-local sample ledger. Changes disappear when this page is refreshed.</p>
                <div className={styles.tableWrap}>
                  <table className={styles.ledgerTable}>
                    <thead><tr><th scope="col">Activity</th><th scope="col">Reference</th><th scope="col">Type</th><th scope="col">Status</th><th scope="col">Amount</th></tr></thead>
                    <tbody>{ledgerEntries.map((entry) => <tr key={entry.id}><td><strong>{entry.description}</strong><small>{entry.date}</small></td><td className={styles.referenceCell}>{entry.reference}</td><td>{entry.type}</td><td><span className={`${styles.statusPill} ${entry.status === "Pending" ? styles.statusPending : entry.status === "Rejected" ? styles.statusRejected : styles.statusSettled}`}>{entry.status}</span></td><td className={entry.amount >= 0 ? styles.positive : styles.transactionAmount}>{entry.amount > 0 ? "+" : entry.amount < 0 ? "−" : ""}{money(Math.abs(entry.amount))}</td></tr>)}</tbody>
                  </table>
                </div>
              </article>
              <article className={styles.panel}>
                <div className={styles.panelHeading}><div><p className={styles.panelKicker}>MAKER / REVIEWER PREVIEW</p><h2>Payout approvals</h2></div><span className={styles.filterLabel}><LockKeyhole size={14} /> Demo only</span></div>
                {transferQueue.length === 0 ? <p className={styles.emptyState}>There are no payout requests to review. Submit one from Bank transfers.</p> : <div className={styles.reviewList}>{transferQueue.map((request) => <div className={styles.reviewRow} key={request.id}><div className={styles.reviewRecipient}><span className={styles.avatar}>{request.recipient.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</span><span><strong>{request.recipient}</strong><small>{request.bank} ···· {request.accountLastFour} · {request.id}</small></span></div><strong className={styles.reviewAmount}>{money(request.amount)}</strong><span className={`${styles.statusPill} ${request.status === "Pending review" ? styles.statusPending : request.status === "Rejected" ? styles.statusRejected : styles.statusSettled}`}>{request.status}</span>{request.status === "Pending review" ? <div className={styles.reviewActions}><button type="button" onClick={() => reviewTransfer(request, "Approved")}>Approve demo</button><button type="button" onClick={() => reviewTransfer(request, "Rejected")}>Reject</button></div> : <span className={styles.reviewComplete}>Reviewed</span>}</div>)}</div>}
              </article>
            </section>
          )}

          {section === "spending" && (
            <section className={styles.sectionWorkspace}>
              <div className={styles.balanceGrid}>
                <article className={styles.balanceCard}><div className={styles.balanceHeader}><span>Spent this month</span><span className={styles.statIcon}><TrendingDown size={16} /></span></div><strong className={styles.balanceAmount}>{displayMoney(2384.65)}</strong><div className={styles.balanceFoot}><span className={styles.positiveText}>6.3% lower</span><span>than last month</span></div></article>
                <article className={styles.balanceCard}><div className={styles.balanceHeader}><span>Budget remaining</span><span className={styles.statIcon}><Wallet size={16} /></span></div><strong className={styles.balanceAmount}>{displayMoney(1215.35)}</strong><div className={styles.balanceFoot}><span>66%</span><span>of monthly plan used</span></div></article>
                <article className={styles.balanceCard}><div className={styles.balanceHeader}><span>Largest category</span><span className={styles.statIcon}><Landmark size={16} /></span></div><strong className={styles.balanceAmount}>{displayMoney(1420)}</strong><div className={styles.balanceFoot}><span>Essentials</span><span>sample category</span></div></article>
              </div>
              <article className={`${styles.panel} ${styles.transactionsPanel}`}><div className={styles.panelHeading}><div><p className={styles.panelKicker}>ACTIVITY</p><h2>All transactions</h2></div><span className={styles.filterLabel}><CalendarDays size={15} /> This month <ChevronDown size={14} /></span></div><TransactionTable query={query} /></article>
            </section>
          )}

          {section === "cards" && (
            <section className={styles.sectionWorkspace}>
              <div className={styles.cardsPageGrid}>
                <article className={`${styles.panel} ${styles.manageCardPanel}`}><div className={styles.panelHeading}><div><p className={styles.panelKicker}>DEMO CARD · 4829</p><h2>Everyday card</h2></div><span className={`${styles.cardStatus} ${frozen ? styles.cardStatusFrozen : ""}`}>{frozen ? "Frozen" : "Active in demo"}</span></div><div className={`${styles.bankCard} ${styles.largeBankCard}`}><div className={styles.bankCardTop}><CircleDollarSign size={26} /><span>atlas</span><span className={styles.cardContactless}>)))</span></div><div className={styles.cardNumber}>•••• &nbsp;•••• &nbsp;•••• &nbsp; 4829</div><div className={styles.bankCardBottom}><span>{customerName.toUpperCase()}</span><span>VISA</span></div></div><p className={styles.cardDisclaimer}>Sample card only. It cannot authorize purchases or access a payment network.</p><div className={styles.cardActions}><button type="button" onClick={() => { setFrozen((value) => !value); setNotice(frozen ? "Demo card unfrozen locally." : "Demo card frozen locally. No real card is connected."); }}><LockKeyhole size={15} />{frozen ? "Unfreeze demo card" : "Freeze demo card"}</button><button type="button" onClick={() => setNotice("Card replacement is unavailable in this demo.")}><CreditCard size={15} />Replace card</button></div></article>
                <article className={styles.panel}><div className={styles.panelHeading}><div><p className={styles.panelKicker}>CARD CONTROLS</p><h2>Spending limits</h2></div></div><div className={styles.limitRow}><span>Daily limit</span><strong>$1,500.00</strong></div><div className={styles.limitRow}><span>Online purchases</span><strong className={styles.settingOn}><Check size={14} /> Enabled</strong></div><div className={styles.limitRow}><span>International use</span><strong className={styles.settingOff}>Disabled</strong></div><button type="button" className={styles.secondaryButton} onClick={() => setNotice("Controls are illustrative and do not affect a real card.")}><Plus size={15} />Manage demo controls</button></article>
              </div>
            </section>
          )}

          {section === "investing" && (
            <section className={styles.sectionWorkspace}>
              <div className={styles.balanceGrid}><article className={`${styles.balanceCard} ${styles.balancePrimary}`}><div className={styles.balanceHeader}><span>Sample portfolio value</span><span className={styles.statIcon}><BriefcaseBusiness size={16} /></span></div><strong className={styles.balanceAmount}>{displayMoney(12840.83)}</strong><div className={styles.balanceFoot}><span className={styles.trendPill}><TrendingUp size={13} /> 2.4%</span><span>illustrative return</span></div></article><article className={styles.balanceCard}><div className={styles.balanceHeader}><span>Cash allocation</span><span className={styles.statIcon}><Wallet size={16} /></span></div><strong className={styles.balanceAmount}>{displayMoney(1960.5)}</strong><div className={styles.balanceFoot}><span>15.3%</span><span>of sample portfolio</span></div></article><article className={styles.balanceCard}><div className={styles.balanceHeader}><span>Positions</span><span className={styles.statIcon}><Activity size={16} /></span></div><strong className={styles.balanceAmount}>04</strong><div className={styles.balanceFoot}><span>Sample assets</span><span>no trading enabled</span></div></article></div>
              <article className={`${styles.panel} ${styles.investTablePanel}`}><div className={styles.panelHeading}><div><p className={styles.panelKicker}>ILLUSTRATIVE ONLY</p><h2>Sample portfolio</h2></div><span className={styles.filterLabel}><ShieldCheck size={15} /> No trades available</span></div><div className={styles.assetList}>{sampleAssets.map(({ ticker, name, value, change, color }) => <div className={styles.assetRow} key={ticker}><span className={styles.assetMark} style={{ backgroundColor: color }}>{ticker.slice(0, 1)}</span><span className={styles.assetName}><strong>{ticker}</strong><small>{name}</small></span><strong className={styles.assetValue}>{displayMoney(value)}</strong><span className={styles.assetChange}>{change}</span></div>)}</div><p className={styles.cardDisclaimer}>These are fictional values for interface demonstration, not investment advice or live market data.</p></article>
            </section>
          )}

          {section === "credit" && (
            <section className={styles.sectionWorkspace}>
              <div className={styles.creditIntro}><div className={styles.scoreCircle}><span>742</span><small>DEMO SCORE</small></div><div><p className={styles.panelKicker}>ILLUSTRATIVE SNAPSHOT</p><h2>Good standing</h2><p>This sample score is fictional. Atlas does not access a credit bureau or make lending decisions.</p></div></div>
              <div className={styles.creditGrid}><article className={styles.panel}><p className={styles.panelKicker}>FACTORS</p><h2>What can shape a credit profile</h2><div className={styles.factorRow}><span>Payment history</span><strong>Strong</strong><div className={styles.factorTrack}><span style={{ width: "88%" }} /></div></div><div className={styles.factorRow}><span>Credit utilization</span><strong>Good</strong><div className={styles.factorTrack}><span style={{ width: "64%" }} /></div></div><div className={styles.factorRow}><span>Account history</span><strong>Building</strong><div className={styles.factorTrack}><span style={{ width: "49%" }} /></div></div></article><article className={`${styles.panel} ${styles.creditNotice}`}><span className={styles.securityIcon}><ShieldCheck size={19} /></span><h2>Your data stays out of this demo.</h2><p>No SSN, bank login, credit report, or other sensitive financial information is requested or stored.</p><button className={styles.textButton} type="button" onClick={() => setNotice("This prototype has no credit bureau integration and stores no credit data.")}>Privacy details <ArrowUpRight size={14} /></button></article></div>
            </section>
          )}

          <footer className={styles.pageFooter}><span>© 2026 Atlas demo</span><span><ShieldCheck size={13} /> Simulated data · no real financial activity</span></footer>
        </main>
      </div>

      {notice && <div className={styles.toast} role="status" aria-live="polite"><span>{notice}</span><button type="button" aria-label="Dismiss message" onClick={() => setNotice("")}><X size={16} /></button></div>}

      {accountOpen && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setAccountOpen(false); }}>
          <section className={styles.transferModal} role="dialog" aria-modal="true" aria-labelledby="account-title">
            <div className={styles.modalHeader}><div><p className={styles.panelKicker}>DEMO ONBOARDING</p><h2 id="account-title">Create a sample account</h2></div><button className={styles.iconButton} type="button" aria-label="Close dialog" onClick={() => setAccountOpen(false)}><X size={18} /></button></div>
            <p className={styles.modalDisclaimer}>No password or sensitive identity data is requested. Use fake values; this account exists only in the current browser page.</p>
            <form onSubmit={createDemoAccount}>
              <label className={styles.formLabel}>Sample full name<input required value={customerName} onChange={(event) => setCustomerName(event.target.value)} autoComplete="off" /></label>
              <label className={styles.formLabel}>Sample email<input required type="email" value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} autoComplete="off" /></label>
              <label className={styles.formLabel}>Demo password<input required type="password" minLength={12} value={customerPassword} onChange={(event) => setCustomerPassword(event.target.value)} autoComplete="new-password" /><small>Use a demo-only password. Never enter a real financial password here.</small></label>
              <label className={styles.formLabel}>Country<select value={country} onChange={(event) => setCountry(event.target.value)}><option value="NG">Nigeria</option><option value="US">United States</option><option value="GB">United Kingdom</option><option value="GH">Ghana</option><option value="KE">Kenya</option><option value="ZA">South Africa</option></select></label>
              <label className={styles.formLabel}>Currency<select value={currency} onChange={(event) => setCurrency(event.target.value)}><option value="NGN">NGN — Nigerian naira</option><option value="USD">USD — US dollar</option><option value="GBP">GBP — Pound sterling</option><option value="EUR">EUR — Euro</option><option value="GHS">GHS — Ghana cedi</option><option value="KES">KES — Kenyan shilling</option><option value="ZAR">ZAR — South African rand</option></select></label>
              {accountCreated && <div className={styles.formAccount}><span className={styles.accountIcon}><ShieldCheck size={16} /></span><span><strong>Current demo account</strong><small>{accountReference}</small></span><Check size={16} /></div>}
              <button className={styles.primaryButton} type="submit"><UserPlus size={16} />Create local demo account</button>
            </form>
          </section>
        </div>
      )}

      {securityOpen && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSecurityOpen(false); }}>
          <section className={styles.transferModal} role="dialog" aria-modal="true" aria-labelledby="security-title">
            <div className={styles.modalHeader}><div><p className={styles.panelKicker}>ATLAS SECURITY</p><h2 id="security-title">Biometrics and QR</h2></div><button className={styles.iconButton} type="button" aria-label="Close security dialog" onClick={() => setSecurityOpen(false)}><X size={18} /></button></div>
            <p className={styles.modalDisclaimer}>Passkeys use this device's fingerprint or face unlock. Face capture is local demo capture, not production liveness verification.</p>
            <div className={styles.securityGrid}>
              <button type="button" className={styles.securityOption} onClick={enrollPasskey}><Fingerprint size={22} /><span><strong>Fingerprint / passkey</strong><small>{passkeyStatus}</small></span></button>
              <button type="button" className={styles.securityOption} onClick={() => { setSecurityOpen(false); setFaceOpen(true); }}><ScanFace size={22} /><span><strong>Face verification</strong><small>{faceStatus}</small></span></button>
              <button type="button" className={styles.securityOption} onClick={() => { setSecurityOpen(false); setQrOpen(true); }}><QrCode size={22} /><span><strong>QR payment</strong><small>Create and scan a sandbox intent</small></span></button>
            </div>
          </section>
        </div>
      )}

      {faceOpen && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setFaceOpen(false); }}>
          <section className={styles.transferModal} role="dialog" aria-modal="true" aria-labelledby="face-title">
            <div className={styles.modalHeader}><div><p className={styles.panelKicker}>LOCAL CAMERA</p><h2 id="face-title">Face capture</h2></div><button className={styles.iconButton} type="button" aria-label="Close face dialog" onClick={() => setFaceOpen(false)}><X size={18} /></button></div>
            <p className={styles.modalDisclaimer}>This capture is only a security UX preview. It does not prove identity or liveness and no server copy is retained.</p>
            <video ref={faceVideoRef} className={styles.faceVideo} muted playsInline aria-label="Front camera preview" />
            <div className={styles.faceStatusRow}><span>{faceStatus}</span><button className={styles.primaryButton} type="button" onClick={captureFace}><Camera size={16} />Capture face</button></div>
          </section>
        </div>
      )}

      {qrOpen && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setQrOpen(false); }}>
          <section className={styles.transferModal} role="dialog" aria-modal="true" aria-labelledby="qr-title">
            <div className={styles.modalHeader}><div><p className={styles.panelKicker}>SANDBOX PAYMENT</p><h2 id="qr-title">Create QR payment</h2></div><button className={styles.iconButton} type="button" aria-label="Close QR dialog" onClick={() => setQrOpen(false)}><X size={18} /></button></div>
            <p className={styles.modalDisclaimer}>QR code and payment intent are server-generated and sandbox-only.</p>
            <label className={styles.formLabel}>Amount in local currency<input type="number" min="0.01" step="0.01" value={qrAmount} onChange={(event) => setQrAmount(event.target.value)} /></label>
            <button className={styles.primaryButton} type="button" onClick={createQrPayment}><QrCode size={16} />Generate QR</button>
            {qrDataUrl && <div className={styles.qrResult}><img src={qrDataUrl} alt="Sandbox QR payment code" /><strong>{qrIntentId}</strong><button className={styles.secondaryButton} type="button" onClick={payQrIntent}>Pay sandbox intent</button></div>}
          </section>
        </div>
      )}

      {transferOpen && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setTransferOpen(false); }}>
          <section className={styles.transferModal} role="dialog" aria-modal="true" aria-labelledby="transfer-title">
            <div className={styles.modalHeader}><div><p className={styles.panelKicker}>LOCAL PREVIEW</p><h2 id="transfer-title">Request a bank payout</h2></div><button className={styles.iconButton} type="button" aria-label="Close dialog" onClick={() => setTransferOpen(false)}><X size={18} /></button></div>
            <p className={styles.modalDisclaimer}>Demo only. This creates a local review request and never sends money. Do not enter real bank details.</p>
            <form onSubmit={simulateTransfer}>
              <label className={styles.formLabel}>Recipient<input required value={recipient} onChange={(event) => setRecipient(event.target.value)} autoComplete="off" /></label>
              <label className={styles.formLabel}>Destination bank<select value={bankName} onChange={(event) => setBankName(event.target.value)}><option>North Bank Demo</option><option>Harbor Credit Union Demo</option><option>Summit Savings Demo</option></select></label>
              <label className={styles.formLabel}>Demo account ending<input required type="text" inputMode="numeric" maxLength={4} pattern="[0-9]{4}" value={accountLastFour} onChange={(event) => setAccountLastFour(event.target.value.replace(/\D/g, "").slice(0, 4))} autoComplete="off" /><small>Use four sample digits only. Never enter a real account number.</small></label>
              <label className={styles.formLabel}>Amount<input required type="number" min="0.01" max={availableFunds.toFixed(2)} step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} inputMode="decimal" /></label>
              <div className={styles.formAccount}><span className={styles.accountIcon}><Wallet size={16} /></span><span><strong>Everyday account</strong><small>Available sample funds · {displayMoney(availableFunds)}</small></span><Check size={16} /></div>
              <button className={styles.primaryButton} type="submit"><ArrowLeftRight size={16} />Create demo payout request</button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}