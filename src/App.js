import React, { useState, useEffect } from "react";
import BurgerMenu from "./components/BurgerMenu";
import Sidebar from "./components/Sidebar";
import EditLayout from "./components/EditLayoutSidebar";
import QuillEditor from "./components/QuillEditor";
import BurgerIcon from "./components/BurgerIcon";
import FlameButton from "./components/FlameButton";
import { useSessions } from "./context/SessionsContext";

function EditorWrapper({ current, onEditTitle, onEditContent, onToggleMenu }) {
  const [title, setTitle] = useState(current?.title || "");

  useEffect(() => {
    setTitle(current?.title || "");
  }, [current]);

  return (
    <div className="flex-1 flex flex-col min-w-0 relative">
      <header className="flex items-center justify-between px-4 py-3 bg-[#060606] border-b border-white/10">
        <div className="flex items-center gap-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => onEditTitle(title)}
            className="bg-transparent text-white text-lg font-semibold focus:outline-none border-b border-transparent focus:border-white/20"
            placeholder="Untitled"
          />
        </div>

        <div className="flex items-center gap-3">
          <FlameButton />
          <button
            onClick={onToggleMenu}
            className="p-2 border-2 border-white rounded-md hover:bg-white/5 transition"
          >
            <BurgerIcon className="text-white" />
          </button>
        </div>
      </header>

      <main className="relative flex-1 p-6 bg-gradient-to-br from-[#012d73] to-black overflow-auto">
        {current ? (
          <QuillEditor
            value={current.content || ""}
            onChange={onEditContent}
            onBlur={() => {
              /* can be used for autosave trigger */
            }}
          />
        ) : (
          <div className="text-white/40 text-center mt-20">
            Select or create a session to begin.
          </div>
        )}
      </main>
    </div>
  );
}

/* === MAIN APP === */
export default function App() {
  const { state, dispatch } = useSessions();
  const { sessions, currentId } = state;
  const [menuOpen, setMenuOpen] = useState(false);
  const [view, setView] = useState("editor"); // "editor" | "layout"

  // === Load, Save, and Listen for Electron Events ===
  useEffect(() => {
    // Load from localStorage on initial render
    const savedState = localStorage.getItem("authno-state");
    if (savedState) {
      const parsed = JSON.parse(savedState);
      dispatch({ type: "SET_SESSIONS", payload: parsed.sessions || [] });
      dispatch({ type: "SET_CURRENT_ID", payload: parsed.currentId || null });
    }

    // Listener for restored books
    const handleRestore = (event) => {
      if (event.data.type === "restored-books") {
        dispatch({ type: "MERGE_SESSIONS", payload: event.data.books });
      }
      if (event.data.type === "missing-books") {
        event.data.messages.forEach((msg) => alert(msg));
      }
    };
    window.addEventListener("message", handleRestore);

    // Listener for opening .authbook files
    const openAuthBookCleanup = window.electron?.onOpenAuthBook((book) => {
      const newBook = {
        id: Date.now().toString(),
        title: book.title || "Untitled Book",
        content: book.content || "",
        preview:
          (book.content || "").replace(/<[^>]*>?/gm, "").slice(0, 60) + "...",
        filePath: book.filePath,
        type: "book",
        created: new Date().toISOString(),
        updated: new Date().toISOString(),
      };
      dispatch({ type: "ADD_SESSION_IF_NOT_EXISTS", payload: newBook });
    });

    return () => {
      window.removeEventListener("message", handleRestore);
      openAuthBookCleanup?.();
    };
  }, [dispatch]);

  // Save state to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("authno-state", JSON.stringify(state));
  }, [state]);

  const handleEditTitle = (newTitle) => {
    dispatch({ type: "EDIT_SESSION_TITLE", payload: newTitle });
  };
  
  const handleEditContent = (newContent) => {
    dispatch({ type: "EDIT_SESSION_CONTENT", payload: newContent });
  };

  const current = sessions.find((s) => s.id === currentId) || null;

  return (
    <div className="h-screen flex bg-[#050505] text-white">
      <Sidebar
        setView={setView}
      />
      {view === "layout" ? (
        <EditLayout />
      ) : (
        <EditorWrapper
          current={current}
          onEditTitle={handleEditTitle}
          onEditContent={handleEditContent}
          onToggleMenu={() => setMenuOpen((v) => !v)}
        />
      )}
      <BurgerMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
    </div>
  );
}

