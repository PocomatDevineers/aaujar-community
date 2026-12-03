export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function safeUrl(value) {
  const url = String(value ?? "").trim();
  if (/^\{\{\{[^}]+\}\}\}$/.test(url)) return url;
  return /^https?:\/\//i.test(url) ? url : "#";
}

function inline(value) {
  return escapeHtml(value).replaceAll("\n", "<br>");
}

export function renderEmailTemplate({
  preheader = "",
  eyebrow = "",
  title,
  intro = [],
  rows = [],
  note = "",
  action = null,
  siteUrl = "https://aaujarbyajita.com.np",
  unsubscribeUrl = "",
}) {
  const introLines = Array.isArray(intro) ? intro : [intro];
  const textParts = [];

  if (eyebrow) textParts.push(eyebrow.toUpperCase());
  if (title) textParts.push(title);
  for (const line of introLines) {
    if (line) textParts.push(String(line));
  }
  for (const row of rows) {
    if (row?.label && row?.value != null && row.value !== "") {
      textParts.push(`${row.label}: ${row.value}`);
    }
  }
  if (note) textParts.push(note);
  if (action?.label && action?.url) textParts.push(`${action.label}: ${action.url}`);
  textParts.push("AAUJAR by Ajita\nPokhara, Nepal");
  if (unsubscribeUrl) textParts.push(`Unsubscribe: ${unsubscribeUrl}`);

  const pageUrl = safeUrl(siteUrl);
  const actionHtml = action?.label && action?.url
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:30px 0 8px;"><tr><td style="border-radius:2px;background:#4a3728;"><a href="${safeUrl(action.url)}" style="display:inline-block;padding:14px 28px;color:#f8f4ee;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:700;letter-spacing:2px;text-decoration:none;text-transform:uppercase;">${escapeHtml(action.label)}</a></td></tr></table>`
    : "";

  const rowsHtml = rows
    .filter(row => row?.label && row?.value != null && row.value !== "")
    .map(row => `<tr><td style="padding:10px 0;border-bottom:1px solid #e6ded2;color:#6f6257;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;vertical-align:top;width:38%;">${escapeHtml(row.label)}</td><td style="padding:10px 0;border-bottom:1px solid #e6ded2;color:#2a2421;font-family:Georgia,serif;font-size:16px;line-height:1.6;vertical-align:top;">${inline(row.value)}</td></tr>`)
    .join("");

  const introHtml = introLines
    .filter(Boolean)
    .map(line => `<p style="margin:0 0 16px;color:#4a423c;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.75;">${inline(line)}</p>`)
    .join("");

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title || "AAUJAR")}</title></head><body style="margin:0;padding:0;background:#efe9df;"><div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div><table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#efe9df;padding:36px 16px;"><tr><td align="center"><table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;background:#fffdf9;border:1px solid #e2d8ca;"><tr><td style="padding:38px 44px 30px;border-bottom:1px solid #e6ded2;text-align:center;"><a href="${pageUrl}" style="color:#1b1817;font-family:Georgia,'Times New Roman',serif;font-size:32px;font-weight:400;letter-spacing:11px;text-decoration:none;">AAUJAR</a><p style="margin:10px 0 0;color:#8a6f4f;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:4px;text-transform:uppercase;">By Ajita &middot; Pokhara, Nepal</p></td></tr><tr><td style="padding:42px 44px 36px;">${eyebrow ? `<p style="margin:0 0 14px;color:#8a6f4f;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:700;letter-spacing:3.5px;text-transform:uppercase;">${escapeHtml(eyebrow)}</p>` : ""}${title ? `<h1 style="margin:0 0 22px;color:#1b1817;font-family:Georgia,'Times New Roman',serif;font-size:31px;font-weight:400;letter-spacing:.5px;line-height:1.25;">${escapeHtml(title)}</h1>` : ""}${introHtml}${rowsHtml ? `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:18px 0 8px;">${rowsHtml}</table>` : ""}${note ? `<p style="margin:24px 0 0;padding:16px 18px;background:#f6f0e7;border-left:3px solid #b9975b;color:#4a423c;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.7;">${inline(note)}</p>` : ""}${actionHtml}</td></tr><tr><td style="padding:28px 44px 34px;background:#f8f4ee;border-top:1px solid #e6ded2;text-align:center;"><p style="margin:0 0 8px;color:#6f6257;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;">AAUJAR by Ajita &middot; Pokhara, Nepal</p><p style="margin:0;color:#a2968a;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.6;">${unsubscribeUrl ? `<a href="${safeUrl(unsubscribeUrl)}" style="color:#8a6f4f;text-decoration:underline;">Unsubscribe</a> &middot; ` : ""}<a href="${pageUrl}" style="color:#8a6f4f;text-decoration:underline;">Visit the studio</a></p></td></tr></table></td></tr></table></body></html>`;

  return { html, text: textParts.join("\n\n") };
}
