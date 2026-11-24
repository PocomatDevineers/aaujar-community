import ContentEvent from "./model.js";

function siteLink(path) {
  const site = (process.env.SITE_URL || "https://aaujarbyajita.com.np").replace(/\/$/, "");
  return `${site}${path.startsWith("/") ? path : `/${path}`}`;
}

export async function recordContentEvent(type, title, path) {
  try {
    return await ContentEvent.create({
      type,
      title: String(title || "New update").trim(),
      url: siteLink(path),
    });
  } catch (error) {
    console.error("Could not record content event:", error.message);
    return null;
  }
}
