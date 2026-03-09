/**
 * Base URLs for API and WebSocket. In the browser we use the current host
 * so the app works when opened from another device on the same network
 * (e.g. laptop runs the app, phone opens http://LAPTOP_IP:3000).
 */

const DEFAULT_PORT_API = 8000;

function getHost(): string {
  if (typeof window !== "undefined") {
    return window.location.hostname;
  }
  return "localhost";
}

export function getApiBase(): string {
  const base = process.env.NEXT_PUBLIC_API_URL;
  if (base) return base;
  return `http://${getHost()}:${DEFAULT_PORT_API}`;
}

export function getWsBase(): string {
  const base = process.env.NEXT_PUBLIC_WS_URL;
  if (base) return base;
  const host = getHost();
  const protocol = typeof window !== "undefined" && window.location.protocol === "https:" ? "wss" : "ws";
  return `${protocol}://${host}:${DEFAULT_PORT_API}`;
}
