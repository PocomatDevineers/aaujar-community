import { createCrudHandlers } from "../crud.js";
import GeneralInquiry from "./model.js";
import { validId } from "../../utils/ids.js";
import {
  sendEmailQuietly,
  sendInquiryStatusEmail,
} from "../../utils/email.js";

const NOTIFY_STATUSES = ["Reviewed", "Completed", "Cancelled"];

const crud = createCrudHandlers({
  Model: GeneralInquiry,
  label: "General inquiry",
  required: ["name", "email"],
});

export const {
  list: listGeneralInquiriesAdmin,
  get: getGeneralInquiry,
  create: createGeneralInquiryAdmin,
  remove: deleteGeneralInquiry,
} = crud;

function validatePartial(body) {
  const errors = {};
  for (const field of ["name", "email"]) {
    if (field in body && !String(body[field] ?? "").trim()) {
      errors[field] = `${field} is required.`;
    }
  }
  return errors;
}

export async function updateGeneralInquiry(req, res) {
  if (!validId(req.params.id)) {
    return res.status(404).json({ status: false, message: "General inquiry not found." });
  }

  const errors = validatePartial(req.body);
  if (Object.keys(errors).length) {
    return res.status(400).json({
      status: false,
      message: "Please fix the highlighted fields.",
      errors,
    });
  }

  const before = await GeneralInquiry.findById(req.params.id).lean();
  if (!before) {
    return res.status(404).json({ status: false, message: "General inquiry not found." });
  }

  const inquiry = await GeneralInquiry.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: "after",
    runValidators: true,
  }).lean();

  if (!inquiry) {
    return res.status(404).json({ status: false, message: "General inquiry not found." });
  }

  if (inquiry.status !== before.status && NOTIFY_STATUSES.includes(inquiry.status)) {
    await sendEmailQuietly(() =>
      sendInquiryStatusEmail(inquiry.email, inquiry, inquiry.status),
    );
  }

  return res.json({ status: true, data: inquiry });
}
