import { useContext, useEffect, useMemo, useState } from "react";
import { Mycontext } from "../context/context";
import { deleteMailForUser, fetchMailbox, generateReply, summarizeMail, toggleStarMail } from "../lib/api";

function normalizeMail(mail = {}) {
  return {
    sender: mail.sender || "",
    reciever: mail.reciever || mail.recipient || "",
    subject: mail.subject || "(No Subject)",
    message: mail.message || mail.messageBody || "",
    date: mail.date || "",
    time: mail.time || "",
  };
}

function getMailKey(mail) {
  const m = normalizeMail(mail);
  return [m.sender, m.reciever, m.subject, m.message, m.date, m.time].join("||");
}

function MailboxView({ endpoint, title, accentClass = "from-sky-500 to-cyan-500" }) {
  const { user } = useContext(Mycontext);
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [summaryData, setSummaryData] = useState(null);
  const [autoReplyData, setAutoReplyData] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingReply, setLoadingReply] = useState(false);
  const [loadingEmails, setLoadingEmails] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [starredSet, setStarredSet] = useState(new Set());

  useEffect(() => {
    async function loadMailbox() {
      if (!user?.name) {
        setEmails([]);
        return;
      }

      setLoadingEmails(true);
      setErrorMessage("");

      try {
        const data = await fetchMailbox(endpoint, user.name);
        const nextEmails = Array.isArray(data) ? data.map(normalizeMail) : [];
        setEmails(nextEmails);
      } catch (error) {
        setErrorMessage(error.message || "Failed to load emails.");
      } finally {
        setLoadingEmails(false);
      }
    }

    loadMailbox();
  }, [endpoint, user?.name]);

  useEffect(() => {
    async function loadStarred() {
      if (!user?.name) return;

      try {
        const data = await fetchMailbox("/fetchstarred", user.name);
        const keySet = new Set((Array.isArray(data) ? data : []).map(getMailKey));
        setStarredSet(keySet);
      } catch (_error) {
        setStarredSet(new Set());
      }
    }

    loadStarred();
  }, [user?.name]);

  const sortedEmails = useMemo(
    () =>
      [...emails].sort(
        (a, b) =>
          new Date(`${b.date || ""} ${b.time || ""}`) -
          new Date(`${a.date || ""} ${a.time || ""}`)
      ),
    [emails]
  );

  const handleSummary = async (email) => {
    setLoadingSummary(true);
    try {
      const data = await summarizeMail(email.message || "");
      setSummaryData({
        summary: data.text,
        subject: email.subject,
        sender: email.sender,
      });
    } catch (error) {
      setSummaryData({
        summary: error.message || "Error generating summary.",
        subject: email.subject,
        sender: email.sender,
      });
    } finally {
      setLoadingSummary(false);
    }
  };

  const handleAutoReply = async (email) => {
    setLoadingReply(true);
    try {
      const data = await generateReply(email.message || "");
      setAutoReplyData({
        replyText: data.text,
        subject: email.subject,
        sender: email.sender,
      });
    } catch (error) {
      setAutoReplyData({
        replyText: error.message || "Error generating auto reply.",
        subject: email.subject,
        sender: email.sender,
      });
    } finally {
      setLoadingReply(false);
    }
  };

  const handleToggleStar = async (email, event) => {
    if (event) event.stopPropagation();
    if (!user?.name) return;

    const key = getMailKey(email);
    const nextStarred = !starredSet.has(key);

    try {
      await toggleStarMail(user.name, email, nextStarred);
      setStarredSet((prev) => {
        const next = new Set(prev);
        if (nextStarred) {
          next.add(key);
        } else {
          next.delete(key);
        }
        return next;
      });

      if (endpoint === "/fetchstarred" && !nextStarred) {
        setEmails((prev) => prev.filter((item) => getMailKey(item) !== key));
        if (selectedEmail && getMailKey(selectedEmail) === key) {
          setSelectedEmail(null);
        }
      }
    } catch (error) {
      setErrorMessage(error.message || "Failed to update starred state.");
    }
  };

  const handleDeleteMail = async (email, event) => {
    if (event) event.stopPropagation();
    if (!user?.name) return;

    const confirmed = window.confirm("Delete this mail?");
    if (!confirmed) return;

    const key = getMailKey(email);
    setDeleting(true);

    try {
      await deleteMailForUser(user.name, email);
      setEmails((prev) => prev.filter((item) => getMailKey(item) !== key));
      setStarredSet((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
      if (selectedEmail && getMailKey(selectedEmail) === key) {
        setSelectedEmail(null);
      }
    } catch (error) {
      setErrorMessage(error.message || "Failed to delete mail.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="relative flex-1 overflow-y-auto bg-slate-950/95">
      <div className="pointer-events-none absolute inset-0">
        <div className={`absolute -top-20 left-8 h-56 w-56 rounded-full bg-gradient-to-br ${accentClass} opacity-20 blur-3xl`} />
        <div className="absolute bottom-4 right-10 h-64 w-64 rounded-full bg-gradient-to-br from-orange-500 to-amber-400 opacity-10 blur-3xl" />
      </div>

      <div className="relative p-4 sm:p-6">
        <div className="mb-4 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-lg">
          <h2 className="text-2xl font-bold tracking-tight text-white">{title}</h2>
          <p className="mt-1 text-sm text-slate-300">Manage mail, generate summaries, draft replies, and star important threads.</p>
        </div>

        {errorMessage && (
          <div className="mb-4 rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">
            {errorMessage}
          </div>
        )}

        {selectedEmail ? (
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-2xl backdrop-blur-lg">
            <button
              onClick={() => setSelectedEmail(null)}
              className="mb-4 inline-flex items-center rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/20"
            >
              Back to {title}
            </button>

            <div className="mb-1 flex items-center justify-between gap-3">
              <h3 className="text-2xl font-semibold text-white">{selectedEmail.subject}</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={(event) => handleToggleStar(selectedEmail, event)}
                  className="rounded-md border border-amber-300/40 bg-amber-400/10 px-2 py-1 text-lg text-amber-300 hover:bg-amber-300/20"
                  title={starredSet.has(getMailKey(selectedEmail)) ? "Unstar" : "Star"}
                >
                  {starredSet.has(getMailKey(selectedEmail)) ? "★" : "☆"}
                </button>
                <button
                  onClick={(event) => handleDeleteMail(selectedEmail, event)}
                  disabled={deleting}
                  className="rounded-md border border-rose-300/40 bg-rose-400/10 px-2 py-1 text-sm text-rose-300 hover:bg-rose-300/20 disabled:opacity-60"
                  title="Delete"
                >
                  Delete
                </button>
              </div>
            </div>
            <p className="text-sm text-slate-300">From: {selectedEmail.sender || "Unknown"}</p>
            <p className="mb-5 text-sm text-slate-400">{selectedEmail.date} {selectedEmail.time}</p>

            <div className="rounded-xl border border-white/10 bg-black/20 p-4 text-slate-100 whitespace-pre-wrap leading-relaxed">
              {selectedEmail.message || "No email body available."}
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={() => handleSummary(selectedEmail)}
                disabled={loadingSummary}
                className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingSummary ? "Summarizing..." : "Summary"}
              </button>
              <button
                onClick={() => handleAutoReply(selectedEmail)}
                disabled={loadingReply}
                className="rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingReply ? "Generating..." : "Auto Reply"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {loadingEmails ? (
              <p className="text-slate-200">Loading emails...</p>
            ) : sortedEmails.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/20 bg-white/5 p-6 text-slate-300">
                No emails to show.
              </div>
            ) : (
              sortedEmails.map((email, index) => {
                const isStarred = starredSet.has(getMailKey(email));
                return (
                  <article
                    key={`${getMailKey(email)}-${index}`}
                    onClick={() => setSelectedEmail(email)}
                    className="cursor-pointer rounded-xl border border-white/10 bg-slate-900/60 p-4 shadow-md transition hover:-translate-y-0.5 hover:border-cyan-300/50 hover:bg-slate-900"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="text-lg font-semibold text-white">{email.subject}</h4>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(event) => handleToggleStar(email, event)}
                          className="rounded-md px-2 py-1 text-lg text-amber-300 hover:bg-amber-300/15"
                          title={isStarred ? "Unstar" : "Star"}
                        >
                          {isStarred ? "★" : "☆"}
                        </button>
                        <button
                          onClick={(event) => handleDeleteMail(email, event)}
                          disabled={deleting}
                          className="rounded-md px-2 py-1 text-xs text-rose-300 hover:bg-rose-300/15 disabled:opacity-60"
                          title="Delete"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <p className="mt-1 text-sm text-slate-300">From: {email.sender}</p>
                    <div className="mt-2 flex justify-between text-xs text-slate-400">
                      <span>{email.time}</span>
                      <span>{email.date}</span>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        )}
      </div>

      {summaryData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-slate-900 p-6 text-white shadow-2xl">
            <button
              onClick={() => setSummaryData(null)}
              className="absolute right-3 top-3 rounded-md bg-white/10 px-2 py-1 text-slate-300 hover:bg-white/20"
            >
              x
            </button>
            <h3 className="text-xl font-bold">Summary: {summaryData.subject}</h3>
            <p className="mt-1 text-sm text-slate-300">From: {summaryData.sender}</p>
            <hr className="my-3 border-white/10" />
            <p className="whitespace-pre-wrap text-slate-100">{summaryData.summary}</p>
          </div>
        </div>
      )}

      {autoReplyData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-slate-900 p-6 text-white shadow-2xl">
            <button
              onClick={() => {
                setAutoReplyData(null);
                setCopied(false);
              }}
              className="absolute right-3 top-3 rounded-md bg-white/10 px-2 py-1 text-slate-300 hover:bg-white/20"
            >
              x
            </button>
            <h3 className="text-xl font-bold">Auto Reply: {autoReplyData.subject}</h3>
            <p className="mt-1 text-sm text-slate-300">To: {autoReplyData.sender}</p>
            <hr className="my-3 border-white/10" />
            <pre className="mb-4 whitespace-pre-wrap text-slate-100">{autoReplyData.replyText}</pre>
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(autoReplyData.replyText || "");
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                } catch (_error) {
                  setCopied(false);
                }
              }}
              className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 transition hover:bg-cyan-400"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default MailboxView;
