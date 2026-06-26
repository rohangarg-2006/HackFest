import clsx from "clsx";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ComposeWindow from "./composemess";
import { askAssistant, fetchMailbox } from "../lib/api";
import { useContext } from "react";
import { Mycontext } from "../context/context";

function Home({ isOpen }) {
  const { user } = useContext(Mycontext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatResponse, setChatResponse] = useState("Ask me anything!");
  const [draftCount, setDraftCount] = useState(0);
  const [starredCount, setStarredCount] = useState(0);

  useEffect(() => {
    let disposed = false;

    async function loadCounts() {
      if (!user?.name) {
        setDraftCount(0);
        setStarredCount(0);
        return;
      }

      try {
        const [drafts, starred] = await Promise.all([
          fetchMailbox("/fetchdraft", user.name),
          fetchMailbox("/fetchstarred", user.name),
        ]);

        if (!disposed) {
          setDraftCount(Array.isArray(drafts) ? drafts.length : 0);
          setStarredCount(Array.isArray(starred) ? starred.length : 0);
        }
      } catch (_error) {
        if (!disposed) {
          setDraftCount(0);
          setStarredCount(0);
        }
      }
    }

    loadCounts();
    const intervalId = setInterval(loadCounts, 10000);

    return () => {
      disposed = true;
      clearInterval(intervalId);
    };
  }, [user?.name, location.pathname]);

  const handleComposeClick = () => {
    setIsComposeOpen(true);
  };

  const handleCloseCompose = () => {
    setIsComposeOpen(false);
  };

  const handleChatSend = async () => {
    if (chatInput.trim() === "") return;

    const input = chatInput;
    setChatResponse("Thinking...");
    setChatInput("");

    try {
      const data = await askAssistant(input);
      setChatResponse(data.text || "No answer found.");
    } catch (error) {
      console.error("Error calling assistant:", error);
      setChatResponse("An error occurred while contacting AI.");
    }
  };

  return (
    <>
      <aside
        className={clsx(
          "bg-slate-900 border-r border-white/10 h-full w-72 flex-shrink-0 overflow-y-auto transition-transform duration-300 ease-in-out",
          {
            "-translate-x-full lg:translate-x-0": !isOpen,
            "translate-x-0": isOpen,
          }
        )}
      >
        <div className="p-4">
          <button
            onClick={handleComposeClick}
            className="flex items-center w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 rounded-full py-2 mb-4 hover:brightness-110 transition"
          >
            <svg
              className="h-5 w-5 ml-3 mr-2"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
            >
              <path d="M15.232 5.232l3.536 3.536M2 18l1.414-1.414 13.536-13.536a2 2 0 012.828 0l2.122 2.122a2 2 0 010 2.828L8.364 21.414H2V18z" />
            </svg>
            <span className="font-semibold mr-3">Compose</span>
          </button>

          <nav className="space-y-1">
            <button
              onClick={() => navigate("/")}
              className="flex items-center w-full px-3 py-2 text-slate-200 rounded-md hover:bg-white/10"
            >
              <svg
                className="h-5 w-5 mr-3 text-gray-500"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                viewBox="0 0 24 24"
              >
                <path d="M4 4h16v13H4z" />
                <path d="M2 6h20M6 20h12" />
              </svg>
              <span>Inbox</span>
            </button>

            <button
              onClick={() => navigate("/starred")}
              className="flex items-center w-full px-3 py-2 text-slate-200 rounded-md hover:bg-white/10"
            >
              <svg
                className="h-5 w-5 mr-3 text-gray-500"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                viewBox="0 0 24 24"
              >
                <path d="M12 17l-5 3 1.54-6.59L3 8.24l6.62-.57L12 2l2.38 5.67 6.62.57-5.54 4.17L17 20z" />
              </svg>
              <span>Starred</span>
              <span className="ml-auto rounded-full bg-amber-400/20 px-2 py-0.5 text-xs text-amber-300">
                {starredCount}
              </span>
            </button>

            <button
              onClick={() => navigate("/sent")}
              className="flex items-center w-full px-3 py-2 text-slate-200 rounded-md hover:bg-white/10"
            >
              <svg
                className="h-5 w-5 mr-3 text-gray-500"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                viewBox="0 0 24 24"
              >
                <path d="M22 2L11 13" />
                <path d="M22 2L15 22l-4-9-9-4z" />
              </svg>
              <span>Sent</span>
            </button>

            <button
              onClick={() => navigate("/drafts")}
              className="flex items-center w-full px-3 py-2 text-slate-200 rounded-md hover:bg-white/10"
            >
              <svg
                className="h-5 w-5 mr-3 text-gray-500"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                viewBox="0 0 24 24"
              >
                <path d="M4 19h16V5H4v14zm8-14v14M4 10h16" />
              </svg>
              <span>Drafts</span>
              <span className="ml-auto rounded-full bg-cyan-400/20 px-2 py-0.5 text-xs text-cyan-300">
                {draftCount}
              </span>
            </button>

            <button
              onClick={() => setIsChatOpen(true)}
              className="flex items-center w-full px-3 py-2 text-slate-200 rounded-md hover:bg-white/10"
            >
              <svg
                className="h-5 w-5 mr-3 text-gray-500"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                viewBox="0 0 24 24"
              >
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
              </svg>
              <span>Chat</span>
            </button>
          </nav>
        </div>
      </aside>

      {isComposeOpen && <ComposeWindow onClose={handleCloseCompose} />}

      {isChatOpen && (
        <div className="fixed bottom-4 right-4 w-[28rem] max-w-[92vw] bg-slate-900/95 shadow-2xl rounded-2xl border border-white/10 p-4 z-50 h-[32rem] flex flex-col">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-semibold text-white">Assistant</h2>
            <button
              onClick={() => setIsChatOpen(false)}
              className="text-slate-300 hover:text-red-400 text-xl font-bold"
            >
              &times;
            </button>
          </div>

          <div className="flex-1 overflow-y-auto border border-white/10 rounded-lg p-3 text-sm text-slate-100 whitespace-pre-line mb-2 bg-black/20">
            {chatResponse}
          </div>

          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask something..."
            className="w-full border border-white/10 bg-slate-800 px-3 py-2 rounded-lg mb-2 text-white"
          />

          <button
            onClick={handleChatSend}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 py-2 rounded-lg font-semibold hover:brightness-110"
          >
            Send
          </button>
        </div>
      )}
    </>
  );
}

export default Home;
