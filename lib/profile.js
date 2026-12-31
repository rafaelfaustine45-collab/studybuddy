const PROFILE_STORAGE_KEY = 'studybuddy-profile-v1';
const PROFILE_EVENT = 'studybuddy-profile-change';

const PREFS_STORAGE_KEY = 'studybuddy-preferences-v1';
const PREFS_EVENT = 'studybuddy-preferences-change';

export const DEFAULT_LOCAL_PROFILE = {
  firstName: '',
  lastName: '',
  avatarUrl: '',
  avatarRemoved: false,
};

export const DEFAULT_PREFERENCES = {
  defaultJenjang: 'SMP',
  defaultMode: 'normal',
};

let cachedProfileRaw = null;
let cachedProfileParsed = DEFAULT_LOCAL_PROFILE;

let cachedPrefsRaw = null;
let cachedPrefsParsed = DEFAULT_PREFERENCES;

export function readStoredProfile() {
  if (typeof window === 'undefined') return DEFAULT_LOCAL_PROFILE;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) {
      cachedProfileRaw = null;
      cachedProfileParsed = DEFAULT_LOCAL_PROFILE;
      return DEFAULT_LOCAL_PROFILE;
    }
    if (raw === cachedProfileRaw) return cachedProfileParsed;
    const parsed = JSON.parse(raw);
    cachedProfileRaw = raw;
    cachedProfileParsed = {
      ...DEFAULT_LOCAL_PROFILE,
      ...(parsed && typeof parsed === 'object' ? parsed : {}),
    };
    return cachedProfileParsed;
  } catch {
    return DEFAULT_LOCAL_PROFILE;
  }
}

export function saveStoredProfile(nextProfile) {
  if (typeof window === 'undefined') return;
  try {
    const merged = { ...DEFAULT_LOCAL_PROFILE, ...nextProfile };
    const json = JSON.stringify(merged);
    window.localStorage.setItem(PROFILE_STORAGE_KEY, json);
    cachedProfileRaw = json;
    cachedProfileParsed = merged;
    window.dispatchEvent(new Event(PROFILE_EVENT));
  } catch {
  }
}

export function subscribeProfile(callback) {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (e) => {
    if (e.key === PROFILE_STORAGE_KEY) callback();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(PROFILE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(PROFILE_EVENT, callback);
  };
}

export function readStoredPreferences() {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) {
      cachedPrefsRaw = null;
      cachedPrefsParsed = DEFAULT_PREFERENCES;
      return DEFAULT_PREFERENCES;
    }
    if (raw === cachedPrefsRaw) return cachedPrefsParsed;
    const parsed = JSON.parse(raw);
    cachedPrefsRaw = raw;
    cachedPrefsParsed = {
      defaultJenjang: parsed?.defaultJenjang === 'SMA' ? 'SMA' : 'SMP',
      defaultMode: parsed?.defaultMode === 'sederhana' ? 'sederhana' : 'normal',
    };
    return cachedPrefsParsed;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function saveStoredPreferences(nextPrefs) {
  if (typeof window === 'undefined') return;
  try {
    const merged = {
      defaultJenjang: nextPrefs?.defaultJenjang === 'SMA' ? 'SMA' : 'SMP',
      defaultMode: nextPrefs?.defaultMode === 'sederhana' ? 'sederhana' : 'normal',
    };
    const json = JSON.stringify(merged);
    window.localStorage.setItem(PREFS_STORAGE_KEY, json);
    cachedPrefsRaw = json;
    cachedPrefsParsed = merged;
    window.dispatchEvent(new Event(PREFS_EVENT));
  } catch {
  }
}

export function subscribePreferences(callback) {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (e) => {
    if (e.key === PREFS_STORAGE_KEY) callback();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(PREFS_EVENT, callback);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(PREFS_EVENT, callback);
  };
}

export function splitFullName(fullName) {
  const clean = String(fullName || '').trim().replace(/\s+/g, ' ');
  if (!clean) return { firstName: '', lastName: '' };
  const parts = clean.split(' ');
  return {
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' '),
  };
}

export function getEffectiveProfile(user, localProfile) {
  const googleName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    '';

  const localFullName = [localProfile?.firstName, localProfile?.lastName]
    .map((v) => String(v || '').trim())
    .filter(Boolean)
    .join(' ');

  const displayName = localFullName || googleName || 'Pelajar';
  const googleAvatar =
    user?.user_metadata?.avatar_url || user?.user_metadata?.picture || '';

  const avatarUrl = localProfile?.avatarRemoved
    ? ''
    : localProfile?.avatarUrl || googleAvatar;

  return {
    displayName,
    avatarUrl,
    initialLetter: displayName.charAt(0).toUpperCase() || 'P',
  };
}
