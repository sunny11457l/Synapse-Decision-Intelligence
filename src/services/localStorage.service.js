/**
 * localStorage-based backend.
 * Drop-in replacement for Firebase Firestore + Auth for demo / academic use.
 * All data is scoped per user and persisted in localStorage.
 */

// ─── Helpers ────────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

const getStore = (key, fallback = []) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const setStore = (key, val) => localStorage.setItem(key, JSON.stringify(val));

// Simulated server-timestamp: returns a plain Date-like object
const now = () => ({ _isDate: true, _ts: Date.now(), toDate: undefined });

// After plain JSON round-trip toDate is gone, so we reconstruct it
const hydrate = (obj) => {
  if (!obj) return obj;
  // Hydrate createdAt / updatedAt
  for (const k of ['createdAt', 'updatedAt']) {
    if (obj[k] && obj[k]._ts) {
      const ts = obj[k]._ts;
      obj[k] = { _ts: ts, toDate: () => new Date(ts) };
    }
  }
  return obj;
};

// ─── Auth ────────────────────────────────────────────────────────────────────
const USERS_KEY = 'synapse_users';
const SESSION_KEY = 'synapse_session';

const getUsers = () => getStore(USERS_KEY, {});
const saveUsers = (u) => setStore(USERS_KEY, u);

export const lsSignup = async (email, password, displayName) => {
  const users = getUsers();
  if (users[email]) throw Object.assign(new Error('Email already in use.'), { code: 'auth/email-already-in-use' });
  const userId = uid();
  const user = { uid: userId, email, displayName, password, photoURL: null, metadata: { creationTime: new Date().toISOString() } };
  users[email] = user;
  saveUsers(users);
  setStore(SESSION_KEY, user);
  return user;
};

export const lsLogin = async (email, password) => {
  const users = getUsers();
  const user = users[email];
  if (!user) throw Object.assign(new Error('No account found.'), { code: 'auth/user-not-found' });
  if (user.password !== password) throw Object.assign(new Error('Incorrect password.'), { code: 'auth/wrong-password' });
  setStore(SESSION_KEY, user);
  return user;
};

export const lsLoginGoogle = async () => {
  // Simulate Google SSO with a fixed demo account
  const email = 'demo@synapse.ai';
  const users = getUsers();
  if (!users[email]) {
    const userId = uid();
    users[email] = { uid: userId, email, displayName: 'Demo User', password: null, photoURL: null, metadata: { creationTime: new Date().toISOString() } };
    saveUsers(users);
  }
  setStore(SESSION_KEY, users[email]);
  return users[email];
};

export const lsLogout = () => {
  localStorage.removeItem(SESSION_KEY);
};

export const lsGetCurrentUser = () => {
  const u = getStore(SESSION_KEY, null);
  return u;
};

export const lsUpdateProfile = (uid, displayName, photoURL) => {
  const users = getUsers();
  const entry = Object.values(users).find((u) => u.uid === uid);
  if (!entry) return;
  entry.displayName = displayName ?? entry.displayName;
  entry.photoURL = photoURL ?? entry.photoURL;
  users[entry.email] = entry;
  saveUsers(users);
  setStore(SESSION_KEY, entry);
};

export const lsResetPassword = async (email) => {
  const users = getUsers();
  if (!users[email]) throw Object.assign(new Error('No account found.'), { code: 'auth/user-not-found' });
  // In a real app this would email the user. Here we just silently succeed.
};

// ─── Decisions ──────────────────────────────────────────────────────────────
const decisionsKey = (uid) => `synapse_decisions_${uid}`;
const bookmarksKey = (uid) => `synapse_bookmarks_${uid}`;

export const lsFetchDecisions = (uid) => {
  return getStore(decisionsKey(uid), []).map(hydrate).sort((a, b) => {
    const at = a.createdAt?._ts ?? 0;
    const bt = b.createdAt?._ts ?? 0;
    return bt - at;
  });
};

export const lsFetchDecision = (uid, id) => {
  const all = lsFetchDecisions(uid);
  return all.find((d) => d.id === id) ?? null;
};

export const lsAddDecision = (uid, data) => {
  const all = getStore(decisionsKey(uid), []);
  const ts = { _ts: Date.now() };
  const entry = { id: uid2(), ...data, createdAt: ts, updatedAt: ts };
  all.push(entry);
  setStore(decisionsKey(uid), all);
  return { id: entry.id };
};

export const lsUpdateDecision = (uid, id, data) => {
  const all = getStore(decisionsKey(uid), []);
  const idx = all.findIndex((d) => d.id === id);
  if (idx === -1) return;
  all[idx] = { ...all[idx], ...data, id, updatedAt: { _ts: Date.now() } };
  setStore(decisionsKey(uid), all);
};

export const lsDeleteDecision = (uid, id) => {
  const all = getStore(decisionsKey(uid), []).filter((d) => d.id !== id);
  setStore(decisionsKey(uid), all);
};

// ─── Bookmarks ───────────────────────────────────────────────────────────────
export const lsFetchBookmarks = (uid) => getStore(bookmarksKey(uid), []);

export const lsAddBookmark = (uid, modelId) => {
  const all = getStore(bookmarksKey(uid), []);
  const id = uid2();
  all.push({ id, modelId, createdAt: { _ts: Date.now() } });
  setStore(bookmarksKey(uid), all);
  return { id };
};

export const lsRemoveBookmark = (uid, bookmarkId) => {
  const all = getStore(bookmarksKey(uid), []).filter((b) => b.id !== bookmarkId);
  setStore(bookmarksKey(uid), all);
};

// tiny uid for decisions/bookmarks (different from user uid helper)
function uid2() { return 'd' + Math.random().toString(36).slice(2) + Date.now().toString(36); }
