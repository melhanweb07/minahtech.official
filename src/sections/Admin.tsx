import { useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Inbox,
  LoaderCircle,
  LogOut,
  Mail,
  RefreshCw,
} from "lucide-react";
import Brand from "../components/Brand";
import { adminEmail, auth, db } from "../lib/firebase";

type Enquiry = {
  id: string;
  name: string;
  business: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  createdAt: Timestamp | null;
  status: "new" | "read";
};

function messageFromDocument(
  id: string,
  data: Record<string, unknown>,
): Enquiry {
  return {
    id,
    name: typeof data.name === "string" ? data.name : "Unnamed enquiry",
    business: typeof data.business === "string" ? data.business : "",
    email: typeof data.email === "string" ? data.email : "",
    phone: typeof data.phone === "string" ? data.phone : "",
    service: typeof data.service === "string" ? data.service : "General enquiry",
    message: typeof data.message === "string" ? data.message : "",
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
    status: data.status === "read" ? "read" : "new",
  };
}

function displayDate(timestamp: Timestamp | null) {
  return timestamp
    ? new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(timestamp.toDate())
    : "Date unavailable";
}

function getSignInErrorMessage(error: unknown) {
  const code =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
      ? error.code
      : "";

  switch (code) {
    case "auth/unauthorized-domain":
      return "This website domain is not authorized in Firebase. Add minahtech-official.vercel.app under Authentication > Settings > Authorized domains, then try again.";
    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup. Allow popups for this site and try again.";
    case "auth/popup-closed-by-user":
      return "The Google sign-in window closed before sign-in finished. Try again and keep the popup open.";
    case "auth/operation-not-allowed":
      return "Google sign-in is disabled for this Firebase project. Enable the Google provider in Firebase Authentication.";
    case "auth/network-request-failed":
      return "Firebase could not be reached. Check your internet connection and try again.";
    default:
      return code
        ? `Sign-in failed (${code}). Check the Firebase Authentication settings and try again.`
        : "Sign-in failed. Check the Firebase Authentication settings and try again.";
  }
}

export default function Admin() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Enquiry[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [authError, setAuthError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    return onAuthStateChanged(
      auth,
      (nextUser) => {
        setAuthReady(true);
        if (!nextUser) {
          setUser(null);
          return;
        }
        if (
          nextUser.email?.toLowerCase() !== adminEmail.toLowerCase() ||
          !nextUser.emailVerified
        ) {
          setUser(null);
          setAuthError(
            `This inbox is restricted to the verified ${adminEmail} account.`,
          );
          void signOut(auth).catch((error: unknown) =>
            console.error("Could not end unauthorized admin session.", error),
          );
          return;
        }
        setAuthError("");
        setUser(nextUser);
      },
      (error) => {
        console.error("Could not check admin authentication.", error);
        setAuthReady(true);
        setAuthError("We couldn't check your sign-in. Please refresh and try again.");
      },
    );
  }, []);

  useEffect(() => {
    if (!user) {
      setMessages([]);
      setSelectedId(null);
      return;
    }

    setLoadError("");
    const inbox = query(
      collection(db, "messages"),
      orderBy("createdAt", "desc"),
      limit(100),
    );
    return onSnapshot(
      inbox,
      (snapshot) => {
        const nextMessages = snapshot.docs.map((message) =>
          messageFromDocument(message.id, message.data()),
        );
        setMessages(nextMessages);
        setSelectedId((current) =>
          current && nextMessages.some((message) => message.id === current)
            ? current
            : (nextMessages[0]?.id ?? null),
        );
      },
      (error) => {
        console.error("Could not load Firebase enquiries.", error);
        setLoadError(
          "Messages could not be loaded. Check your connection and Firestore rules, then refresh.",
        );
      },
    );
  }, [user]);

  async function handleSignIn() {
    setSigningIn(true);
    setAuthError("");
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(auth, provider);
      if (
        result.user.email?.toLowerCase() !== adminEmail.toLowerCase() ||
        !result.user.emailVerified
      ) {
        await signOut(auth);
        setAuthError(
          `Sign in with the verified ${adminEmail} Google account to view messages.`,
        );
      }
    } catch (error) {
      console.error("Google admin sign-in failed.", error);
      setAuthError(getSignInErrorMessage(error));
    } finally {
      setSigningIn(false);
    }
  }

  async function handleSignOut() {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Admin sign-out failed.", error);
      setAuthError("We couldn't sign you out. Please close this browser tab.");
    }
  }

  async function markAsRead(message: Enquiry) {
    if (message.status === "read") return;
    setUpdating(true);
    try {
      await updateDoc(doc(db, "messages", message.id), { status: "read" });
    } catch (error) {
      console.error("Could not mark enquiry as read.", error);
      setLoadError("This message could not be updated. Check access and try again.");
    } finally {
      setUpdating(false);
    }
  }

  const selected = messages.find((message) => message.id === selectedId) ?? null;
  const unreadCount = messages.filter((message) => message.status === "new").length;

  return (
    <main className="admin-page">
      <header className="admin-header">
        <Brand />
        <a className="admin-back-link" href="/">
          <ArrowLeft size={16} /> Back to website
        </a>
      </header>

      {!authReady ? (
        <div className="admin-loading" role="status">
          <LoaderCircle className="loading-icon" size={22} />
          Checking authorised access...
        </div>
      ) : !user ? (
        <section className="admin-login" aria-labelledby="admin-title">
          <span className="admin-login-icon">
            <Inbox size={25} />
          </span>
          <p className="eyebrow">PRIVATE ADMIN AREA</p>
          <h1 id="admin-title">Enquiry inbox</h1>
          <p>
            Sign in with the authorised Google account to view and manage
            website enquiries.
          </p>
          <button
            className="button button-primary"
            type="button"
            onClick={handleSignIn}
            disabled={signingIn}
          >
            {signingIn ? (
              <>
                <LoaderCircle className="loading-icon" size={18} />
                Signing in...
              </>
            ) : (
              <>
                <GoogleMark />
                Sign in with Google
              </>
            )}
          </button>
          <p className="admin-authorised-email">
            Authorised account: <strong>{adminEmail}</strong>
          </p>
          {authError && (
            <p className="admin-alert" role="alert">
              {authError}
            </p>
          )}
        </section>
      ) : (
        <section className="admin-dashboard" aria-labelledby="admin-title">
          <div className="admin-dashboard-heading">
            <div>
              <p className="eyebrow">MINAH TECH / PRIVATE ADMIN</p>
              <h1 id="admin-title">Enquiry inbox</h1>
              <p>
                Signed in as <strong>{user.email}</strong>
              </p>
            </div>
            <button
              className="admin-signout"
              type="button"
              onClick={handleSignOut}
            >
              <LogOut size={16} /> Sign out
            </button>
          </div>

          <div className="admin-inbox-summary" aria-live="polite">
            <span>
              <Inbox size={17} /> {messages.length} recent{" "}
              {messages.length === 1 ? "message" : "messages"}
            </span>
            <span>{unreadCount} new</span>
          </div>

          {loadError && (
            <p className="admin-alert" role="alert">
              {loadError}
            </p>
          )}

          <div className="admin-inbox">
            <div className="admin-message-list" aria-label="Recent messages">
              {messages.length ? (
                messages.map((message) => (
                  <button
                    className={`admin-message-preview ${selected?.id === message.id ? "is-selected" : ""}`}
                    type="button"
                    key={message.id}
                    onClick={() => setSelectedId(message.id)}
                  >
                    <span className="admin-message-preview-top">
                      <strong>{message.name}</strong>
                      <span className={`admin-status ${message.status}`}>
                        {message.status === "new" ? "New" : "Read"}
                      </span>
                    </span>
                    <span className="admin-message-service">
                      {message.service}
                    </span>
                    <span className="admin-message-excerpt">
                      {message.message}
                    </span>
                    <time>
                      {displayDate(message.createdAt)}
                    </time>
                  </button>
                ))
              ) : (
                <div className="admin-empty">
                  <Inbox size={24} />
                  <p>No enquiries yet.</p>
                  <span>New website messages will appear here.</span>
                </div>
              )}
            </div>

            <article className="admin-message-detail">
              {selected ? (
                <>
                  <div className="admin-detail-heading">
                    <div>
                      <span className={`admin-status ${selected.status}`}>
                        {selected.status === "new" ? "New enquiry" : "Read"}
                      </span>
                      <h2>{selected.name}</h2>
                      {selected.business && <p>{selected.business}</p>}
                    </div>
                    {selected.status === "new" && (
                      <button
                        className="admin-mark-read"
                        type="button"
                        onClick={() => void markAsRead(selected)}
                        disabled={updating}
                      >
                        {updating ? (
                          <LoaderCircle size={15} className="loading-icon" />
                        ) : (
                          <Check size={15} />
                        )}
                        Mark as read
                      </button>
                    )}
                  </div>
                  <dl className="admin-message-meta">
                    <div>
                      <dt>Service</dt>
                      <dd>{selected.service}</dd>
                    </div>
                    <div>
                      <dt>Received</dt>
                      <dd>{displayDate(selected.createdAt)}</dd>
                    </div>
                    <div>
                      <dt>Email</dt>
                      <dd>
                        <a href={`mailto:${selected.email}`}>
                          {selected.email} <ArrowUpRight size={13} />
                        </a>
                      </dd>
                    </div>
                    <div>
                      <dt>Phone</dt>
                      <dd>
                        <a href={`tel:${selected.phone}`}>
                          {selected.phone} <ArrowUpRight size={13} />
                        </a>
                      </dd>
                    </div>
                  </dl>
                  <div className="admin-message-body">
                    <h3>Project details</h3>
                    <p>{selected.message}</p>
                  </div>
                  <a
                    className="button button-primary admin-reply"
                    href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.service} enquiry`)}`}
                  >
                    <Mail size={16} /> Reply by email
                  </a>
                </>
              ) : (
                <div className="admin-empty admin-empty-detail">
                  <RefreshCw size={23} />
                  <p>Select a message to view its details.</p>
                </div>
              )}
            </article>
          </div>
        </section>
      )}
    </main>
  );
}

function GoogleMark() {
  return (
    <svg
      className="google-mark"
      viewBox="0 0 48 48"
      role="img"
      aria-label="Google"
    >
      <path
        fill="#4285F4"
        d="M43.6 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11a9.4 9.4 0 0 1-4.1 6.2v5.2h6.7c3.9-3.6 6-8.9 6-15.4Z"
      />
      <path
        fill="#34A853"
        d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.2c-1.8 1.2-4.1 2-6.8 2-5.2 0-9.6-3.5-11.2-8.2H5.9v5.3A20 20 0 0 0 24 44Z"
      />
      <path
        fill="#FBBC05"
        d="M12.8 27.7a12 12 0 0 1 0-7.4V15H5.9a20 20 0 0 0 0 18Z"
      />
      <path
        fill="#EA4335"
        d="M24 12.1c3 0 5.7 1 7.8 3.1l5.9-5.9C34.1 6.1 29.5 4 24 4A20 20 0 0 0 5.9 15l6.9 5.3c1.6-4.7 6-8.2 11.2-8.2Z"
      />
    </svg>
  );
}
