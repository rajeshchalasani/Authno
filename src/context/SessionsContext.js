import React, { createContext, useReducer, useContext } from "react";

const SessionsContext = createContext();

const initialState = {
  sessions: [],
  currentId: null,
};

function sessionsReducer(state, action) {
  switch (action.type) {
    case "SET_SESSIONS":
      return { ...state, sessions: action.payload };
    case "SET_CURRENT_ID":
      return { ...state, currentId: action.payload };
    case "ADD_SESSION":
      return {
        ...state,
        sessions: [action.payload, ...state.sessions],
        currentId: action.payload.id,
      };
    case "DELETE_SESSION":
      const newSessions = state.sessions.filter(
        (session) => session.id !== action.payload
      );
      return {
        ...state,
        sessions: newSessions,
        currentId:
          state.currentId === action.payload ? null : state.currentId,
      };
    case "EDIT_SESSION_TITLE":
      return {
        ...state,
        sessions: state.sessions.map((session) =>
          session.id === state.currentId
            ? { ...session, title: action.payload }
            : session
        ),
      };
    case "EDIT_SESSION_CONTENT":
      return {
        ...state,
        sessions: state.sessions.map((session) =>
          session.id === state.currentId
            ? {
                ...session,
                content: action.payload,
                preview:
                  action.payload.replace(/<[^>]*>?/gm, "").slice(0, 60) +
                  "...",
              }
            : session
        ),
      };
    case "MERGE_SESSIONS":
        const newOnes = action.payload.filter(
            (book) => !state.sessions.some((s) => s.filePath === book.filePath)
        );
        if (newOnes.length > 0) {
            return { ...state, sessions: [...newOnes, ...state.sessions] };
        }
        return state;
    case "ADD_SESSION_IF_NOT_EXISTS":
        if (state.sessions.some((s) => s.filePath === action.payload.filePath)) {
            return state;
        }
        return {
            ...state,
            sessions: [action.payload, ...state.sessions],
            currentId: action.payload.id,
        };
    default:
      return state;
  }
}

export function SessionsProvider({ children }) {
  const [state, dispatch] = useReducer(sessionsReducer, initialState);

  return (
    <SessionsContext.Provider value={{ state, dispatch }}>
      {children}
    </SessionsContext.Provider>
  );
}

export function useSessions() {
  const context = useContext(SessionsContext);
  if (context === undefined) {
    throw new Error("useSessions must be used within a SessionsProvider");
  }
  return context;
}
