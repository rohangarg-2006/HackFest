const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.error || `Request failed with status ${response.status}`);
  }

  return data;
}

export function signup(payload) {
  return request("/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function login(payload) {
  return request("/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchMailbox(endpoint, name) {
  return request(endpoint, {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export function sendMail(payload) {
  return request("/send", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function saveDraft(payload) {
  return request("/draft", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function toggleStarMail(name, mail, starred) {
  return request("/toggle-star", {
    method: "POST",
    body: JSON.stringify({ name, mail, starred }),
  });
}

export function deleteMailForUser(name, mail) {
  return request("/delete-mail", {
    method: "POST",
    body: JSON.stringify({ name, mail }),
  });
}

export function summarizeMail(message) {
  return request("/ai/summary", {
    method: "POST",
    body: JSON.stringify({ message }),
  });
}

export function generateReply(message) {
  return request("/ai/reply", {
    method: "POST",
    body: JSON.stringify({ message }),
  });
}

export function askAssistant(message) {
  return request("/ai/chat", {
    method: "POST",
    body: JSON.stringify({ message }),
  });
}

export { API_BASE_URL };
