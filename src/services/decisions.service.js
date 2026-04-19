import {
  lsFetchDecisions, lsFetchDecision,
  lsAddDecision, lsUpdateDecision, lsDeleteDecision,
  lsFetchBookmarks, lsAddBookmark, lsRemoveBookmark,
} from './localStorage.service';

// ── Decisions ─────────────────────────────────────
export const addDecision = (uid, data) =>
  Promise.resolve(lsAddDecision(uid, data));

export const updateDecision = (uid, id, data) => {
  lsUpdateDecision(uid, id, data);
  return Promise.resolve();
};

export const deleteDecision = (uid, id) => {
  lsDeleteDecision(uid, id);
  return Promise.resolve();
};

export const fetchDecisions = (uid) =>
  Promise.resolve(lsFetchDecisions(uid));

export const fetchDecision = (uid, id) =>
  Promise.resolve(lsFetchDecision(uid, id));

// ── Bookmarks ─────────────────────────────────────
export const addBookmark = (uid, modelId) =>
  Promise.resolve(lsAddBookmark(uid, modelId));

export const removeBookmark = (uid, bookmarkId) => {
  lsRemoveBookmark(uid, bookmarkId);
  return Promise.resolve();
};

export const fetchBookmarks = (uid) =>
  Promise.resolve(lsFetchBookmarks(uid));
