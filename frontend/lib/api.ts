import { getApiBase } from "./host";

async function apiFetch(url: string, options: RequestInit) {
  try {
    const res = await fetch(url, options);
    const text = await res.text();
    if (!res.ok) {
      let msg = `Request failed (${res.status})`;
      try {
        const json = JSON.parse(text);
        if (json.detail) msg = typeof json.detail === "string" ? json.detail : msg;
      } catch {
        if (text) msg = text.slice(0, 100);
      }
      throw new Error(msg);
    }
    return text ? JSON.parse(text) : {};
  } catch (e) {
    if (e instanceof Error) {
      if (e.message === "Failed to fetch" || e.name === "TypeError") {
        throw new Error("Cannot reach server. Start the backend: pnpm run backend");
      }
      throw e;
    }
    throw new Error("Cannot reach server. Start the backend: pnpm run backend");
  }
}

export async function createGame(name: string) {
  const base = getApiBase();
  return apiFetch(`${base}/api/games`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
}

export async function joinGame(code: string, name: string) {
  const base = getApiBase();
  return apiFetch(`${base}/api/games/${code.toUpperCase()}/join`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
}
