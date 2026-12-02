const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

let authToken = null;
let unauthorizedHandler = null;

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

const MESSAGES = {
  400: 'Alguns dados estão inválidos. Revise e tente de novo.',
  401: 'Sua sessão expirou. Entre novamente.',
  404: 'Não encontramos esse conteúdo.',
  413: 'O texto ficou grande demais para enviar.',
};

function messageFor(status) {
  if (MESSAGES[status]) return MESSAGES[status];
  if (status >= 500) return 'O servidor teve um problema. Tente de novo em instantes.';
  return 'Não foi possível concluir a ação.';
}

export function setAuthToken(token) {
  authToken = token || null;
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export async function request(path, { method = 'GET', body, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('Sem conexão com o servidor. Verifique sua internet e tente de novo.', 0);
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && headers.Authorization && unauthorizedHandler) {
      unauthorizedHandler();
    }
    throw new ApiError(messageFor(response.status), response.status, data);
  }

  return data;
}
