import Setting from "./model.js";

export async function getSettings(_req, res) {
  const settings = await Setting.findOne({ key: "settings" }).lean();
  res.json({ status: true, data: settings });
}

export async function updateSettings(req, res) {
  const settings = await Setting.findOneAndUpdate(
    { key: "settings" },
    req.body,
    { returnDocument: "after", upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).lean();
  res.json({ status: true, data: settings });
}
