import { validId } from "../utils/ids.js";

export function createCrudHandlers({
  Model,
  label,
  required = [],
  unique = {},
  sort = { createdAt: -1 },
  onCreated = null,
  onUpdated = null,
  onRemoved = null,
}) {
  const notFound = res => res.status(404).json({ status: false, message: `${label} not found.` });

  const badRequest = (res, errors) => res.status(400).json({
    status: false,
    message: "Please fix the highlighted fields.",
    errors,
  });

  const validate = (body, partial = false) => {
    const errors = {};
    for (const field of required) {
      if (partial && !(field in body)) continue;
      if (!body[field] || !String(body[field]).trim()) errors[field] = `${field} is required.`;
    }
    return errors;
  };

  const duplicate = (error, res) => {
    if (error?.code !== 11000) return null;
    const key = Object.keys(error.keyPattern || {})[0];
    const field = unique[key] || key;
    return badRequest(res, { [field]: `${label} already exists.` });
  };

  return {
    list: async (req, res) => {
      const items = await Model.find().sort(sort).lean();
      res.json({ status: true, data: items });
    },

    get: async (req, res) => {
      if (!validId(req.params.id)) return notFound(res);
      const item = await Model.findById(req.params.id).lean();
      if (!item) return notFound(res);
      res.json({ status: true, data: item });
    },

    create: async (req, res) => {
      const errors = validate(req.body);
      if (Object.keys(errors).length) return badRequest(res, errors);
      try {
        const item = await Model.create(req.body);
        if (onCreated) await onCreated(item, req);
        return res.status(201).json({ status: true, data: item });
      } catch (error) {
        return duplicate(error, res) || Promise.reject(error);
      }
    },

    update: async (req, res) => {
      if (!validId(req.params.id)) return notFound(res);
      const errors = validate(req.body, true);
      if (Object.keys(errors).length) return badRequest(res, errors);
      try {
        const before = await Model.findById(req.params.id).lean();
        if (!before) return notFound(res);
        const item = await Model.findByIdAndUpdate(req.params.id, req.body, {
          returnDocument: "after",
          runValidators: true,
        }).lean();
        if (!item) return notFound(res);
        if (onUpdated) await onUpdated(before, item, req);
        return res.json({ status: true, data: item });
      } catch (error) {
        return duplicate(error, res) || Promise.reject(error);
      }
    },

    remove: async (req, res) => {
      if (!validId(req.params.id)) return notFound(res);
      const item = await Model.findByIdAndDelete(req.params.id);
      if (!item) return notFound(res);
      if (onRemoved) await onRemoved(item, req);
      res.json({ status: true, message: "Deleted" });
    },
  };
}
