// Authentication and account API service communicating with Express JWT endpoints

async function parseJsonResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.error || 'Something went wrong. Please try again.';
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return data;
}

function buildHeaders(token) {
  const headers = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'ShopEase',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function registerUser({ name, email, password }) {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(),
    body: JSON.stringify({ name, email, password }),
  });
  return parseJsonResponse(response);
}

export async function loginUser({ email, password }) {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(),
    body: JSON.stringify({ email, password }),
  });
  return parseJsonResponse(response);
}

export async function logoutUser(token) {
  const response = await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(token),
  });
  return parseJsonResponse(response);
}

export async function fetchUserProfile(token) {
  const response = await fetch('/api/auth/profile', {
    method: 'GET',
    credentials: 'include',
    headers: buildHeaders(token),
  });
  return parseJsonResponse(response);
}

export async function updateUserProfile(token, profileData) {
  const response = await fetch('/api/auth/profile', {
    method: 'PUT',
    credentials: 'include',
    headers: buildHeaders(token),
    body: JSON.stringify(profileData),
  });
  return parseJsonResponse(response);
}

export async function fetchServerOrders(token) {
  const response = await fetch('/api/orders', {
    method: 'GET',
    credentials: 'include',
    headers: buildHeaders(token),
  });
  return parseJsonResponse(response);
}

export async function createServerOrder(token, orderPayload) {
  const response = await fetch('/api/orders', {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(token),
    body: JSON.stringify(orderPayload),
  });
  return parseJsonResponse(response);
}
