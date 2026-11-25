const STORAGE_KEY = 'healthdekho.session';

export function loadSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (session.expiresAt && Date.parse(session.expiresAt) <= Date.now()) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function saveSession({ token, expiresAt, user }) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ token, expiresAt, user }));
}

export function clearSession() {
  sessionStorage.removeItem(STORAGE_KEY);
}

export function getToken() {
  return loadSession()?.token ?? null;
}
