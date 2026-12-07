const API_BASE = "https://api.resend.com";

function configured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export function segmentId() {
  return String(process.env.RESEND_SEGMENT_ID || "").trim();
}

export function broadcastConfigured() {
  return configured() && Boolean(segmentId());
}

async function request(path, { method = "GET", body } = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "User-Agent": "aaujar-api/1.0",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const raw = await response.text();
  let data = null;
  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    data = raw;
  }

  if (!response.ok) {
    const error = new Error(
      `Resend ${method} ${path} failed ${response.status}: ${raw}`,
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

function contactPath(email) {
  return `/contacts/${encodeURIComponent(email)}`;
}

function segmentPath(email, segment) {
  return `${contactPath(email)}/segments/${encodeURIComponent(segment)}`;
}

async function ignoreStatus(promise, statuses) {
  try {
    return await promise;
  } catch (error) {
    if (statuses.includes(error.status)) return null;
    throw error;
  }
}

export async function addSubscriberToSegment(email) {
  if (!broadcastConfigured() || !email) return false;
  const segment = segmentId();

  try {
    await request("/contacts", {
      method: "POST",
      body: {
        email,
        unsubscribed: false,
        segments: [{ id: segment }],
      },
    });
    return true;
  } catch (error) {
    if (![409, 422].includes(error.status)) throw error;
  }

  await ignoreStatus(
    request(contactPath(email), {
      method: "PATCH",
      body: { unsubscribed: false },
    }),
    [404],
  );
  await ignoreStatus(
    request(segmentPath(email, segment), { method: "POST" }),
    [409, 422],
  );

  return true;
}

export async function removeSubscriberFromSegment(email) {
  if (!broadcastConfigured() || !email) return false;

  await ignoreStatus(
    request(segmentPath(email, segmentId()), { method: "DELETE" }),
    [404],
  );

  return true;
}

export async function deleteSubscriberContact(email) {
  if (!configured() || !email) return false;

  await ignoreStatus(request(contactPath(email), { method: "DELETE" }), [404]);

  return true;
}

export async function sendBroadcast({ subject, html, text }) {
  if (!broadcastConfigured()) return null;

  const data = await request("/broadcasts", {
    method: "POST",
    body: {
      segment_id: segmentId(),
      from: process.env.EMAIL_FROM,
      subject,
      html,
      text,
      send: true,
    },
  });

  return data?.id || "broadcast";
}
