export type Account = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  token?: string | null;
  provider?: string | null;
};

const ACCOUNTS_KEY = "nc_accounts_v1";
const SELECTED_KEY = "nc_selected_account_v1";

export function getSavedAccounts(): Account[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Account[];
  } catch (err) {
    console.warn("getSavedAccounts: failed to read", err);
    return [];
  }
}

export function saveAccount(account: Account) {
  try {
    // normalize image to an absolute URL before saving
    const normalized = { ...account } as Account;
    try {
      const origin = process.env.NEXT_PUBLIC_API_ORIGIN || "https://localhost:7228";
      if (normalized.image) {
        if (!/^https?:\/\//i.test(normalized.image)) {
          // relative path -> prepend origin
          normalized.image = `${origin}${normalized.image}`;
        }
      }
    } catch (err) {
      // ignore env issues
    }

    const list = getSavedAccounts();
    const idx = list.findIndex((a) => a.id === account.id);
    if (idx >= 0) list[idx] = { ...list[idx], ...normalized };
    else list.unshift(normalized);
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
    // Set as selected when saving
    setSelectedAccountId(account.id);
  } catch (err) {
    console.warn("saveAccount: failed to save", err);
  }
}

export function removeAccount(id: string) {
  try {
    const list = getSavedAccounts().filter((a) => a.id !== id);
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
    const selected = getSelectedAccountId();
    if (selected === id) {
      if (list.length) setSelectedAccountId(list[0].id);
      else localStorage.removeItem(SELECTED_KEY);
    }
  } catch (err) {
    console.warn("removeAccount: failed", err);
  }
}

export function getSelectedAccountId(): string | null {
  try {
    return localStorage.getItem(SELECTED_KEY);
  } catch {
    return null;
  }
}

export function setSelectedAccountId(id: string | null) {
  try {
    if (id) localStorage.setItem(SELECTED_KEY, id);
    else localStorage.removeItem(SELECTED_KEY);
  } catch (err) {
    console.warn("setSelectedAccountId: failed", err);
  }
}

export function getSelectedAccount(): Account | null {
  try {
    const id = getSelectedAccountId();
    if (!id) return null;
    return getSavedAccounts().find((a) => a.id === id) ?? null;
  } catch {
    return null;
  }
}

export function clearAccounts() {
  try {
    localStorage.removeItem(ACCOUNTS_KEY);
    localStorage.removeItem(SELECTED_KEY);
  } catch (err) {
    console.warn("clearAccounts: failed", err);
  }
}
