import { createContext, useCallback, useContext, useEffect, useReducer } from 'react';
import {
  fetchDecisions, addDecision, updateDecision, deleteDecision,
  fetchBookmarks, addBookmark, removeBookmark,
} from '../services/decisions.service';
import { useAuth } from './AuthContext';

const DecisionsContext = createContext(null);

const initialState = {
  decisions: [],
  bookmarks: [],
  loading: false,
  error: null,
};

function makeTimestamp() {
  const ts = Date.now();
  return { _ts: ts, toDate: () => new Date(ts) };
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':   return { ...state, loading: action.payload };
    case 'SET_ERROR':     return { ...state, error: action.payload };
    case 'SET_DECISIONS': return { ...state, decisions: action.payload };
    case 'SET_BOOKMARKS': return { ...state, bookmarks: action.payload };
    case 'ADD_DECISION':  return { ...state, decisions: [action.payload, ...state.decisions] };
    case 'UPDATE_DECISION':
      return {
        ...state,
        decisions: state.decisions.map((d) =>
          d.id === action.payload.id ? action.payload : d
        ),
      };
    case 'DELETE_DECISION':
      return { ...state, decisions: state.decisions.filter((d) => d.id !== action.payload) };
    case 'ADD_BOOKMARK':
      return { ...state, bookmarks: [...state.bookmarks, action.payload] };
    case 'REMOVE_BOOKMARK':
      return { ...state, bookmarks: state.bookmarks.filter((b) => b.id !== action.payload) };
    default: return state;
  }
}

export function DecisionsProvider({ children }) {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(reducer, initialState);

  // Load decisions + bookmarks when user changes
  useEffect(() => {
    if (!user) {
      dispatch({ type: 'SET_DECISIONS', payload: [] });
      dispatch({ type: 'SET_BOOKMARKS', payload: [] });
      return;
    }
    dispatch({ type: 'SET_LOADING', payload: true });
    Promise.all([fetchDecisions(user.uid), fetchBookmarks(user.uid)])
      .then(([decisions, bookmarks]) => {
        dispatch({ type: 'SET_DECISIONS', payload: decisions });
        dispatch({ type: 'SET_BOOKMARKS', payload: bookmarks });
      })
      .catch((e) => dispatch({ type: 'SET_ERROR', payload: e.message }))
      .finally(() => dispatch({ type: 'SET_LOADING', payload: false }));
  }, [user]);

  const createDecision = useCallback(async (data) => {
    const ref = await addDecision(user.uid, data);
    const ts = makeTimestamp();
    dispatch({
      type: 'ADD_DECISION',
      payload: { ...data, id: ref.id, createdAt: ts, updatedAt: ts },
    });
    return ref.id;
  }, [user]);

  const editDecision = useCallback(async (id, data) => {
    await updateDecision(user.uid, id, data);
    const ts = makeTimestamp();
    dispatch({
      type: 'UPDATE_DECISION',
      payload: { ...data, id, updatedAt: ts },
    });
  }, [user]);

  const removeDecision = useCallback(async (id) => {
    await deleteDecision(user.uid, id);
    dispatch({ type: 'DELETE_DECISION', payload: id });
  }, [user]);

  const bookmarkModel = useCallback(async (modelId) => {
    const alreadyBookmarked = state.bookmarks.find((b) => b.modelId === modelId);
    if (alreadyBookmarked) {
      await removeBookmark(user.uid, alreadyBookmarked.id);
      dispatch({ type: 'REMOVE_BOOKMARK', payload: alreadyBookmarked.id });
    } else {
      const ref = await addBookmark(user.uid, modelId);
      dispatch({ type: 'ADD_BOOKMARK', payload: { id: ref.id, modelId } });
    }
  }, [user, state.bookmarks]);

  const isBookmarked = useCallback(
    (modelId) => state.bookmarks.some((b) => b.modelId === modelId),
    [state.bookmarks]
  );

  const refreshDecisions = useCallback(async () => {
    if (!user) return;
    dispatch({ type: 'SET_LOADING', payload: true });
    const decisions = await fetchDecisions(user.uid);
    dispatch({ type: 'SET_DECISIONS', payload: decisions });
    dispatch({ type: 'SET_LOADING', payload: false });
  }, [user]);

  return (
    <DecisionsContext.Provider value={{
      ...state,
      createDecision,
      editDecision,
      removeDecision,
      bookmarkModel,
      isBookmarked,
      refreshDecisions,
    }}>
      {children}
    </DecisionsContext.Provider>
  );
}

export const useDecisions = () => {
  const ctx = useContext(DecisionsContext);
  if (!ctx) throw new Error('useDecisions must be used inside DecisionsProvider');
  return ctx;
};
