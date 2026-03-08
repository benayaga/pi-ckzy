const ACCESS_TOKEN_KEY = 'pickzy_admin_access_token';

export type JwtUser = {
  sub: string;
  phone: string;
  role: string;
  exp?: number;
};

export function saveAccessToken(token: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function loadAccessToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function clearAccessToken() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
}

export function getCurrentUser(): JwtUser | null {
  const token = loadAccessToken();
  if (!token) return null;

  try {
    const payloadPart = token.split('.')[1];
    if (!payloadPart) return null;
    const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64)) as JwtUser;
    return payload;
  } catch {
    return null;
  }
}
