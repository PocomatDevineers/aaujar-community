import { createCrudHandlers } from "../crud.js";
import ProductInquiry from "./model.js";
import { validId } from "../../utils/ids.js";
import {
  sendEmailQuietly,
  sendInquiryStatusEmail,
} from "../../utils/email.js";

const NOTIFY_STATUSES = ["Reviewed", "Completed", "Cancelled"];

const crud = createCrudHandlers({
  Model: ProductInquiry,
  label: "Product inquiry",
  required: ["productName", "customerName", "email"],
});

export const {
  list: listProductInquiriesAdmin,
  get: getProductInquiry,
  create: createProductInquiryAdmin,
  remove: deleteProductInquiry,
} = crud;

function validatePartial(body) {
  const errors = {};
  for (const field of ["productName", "customerName", "email"]) {
    if (field in body && !String(body[field] ?? "").trim()) {
      errors[field] = `${field} is required.`;
    }
  }
  return errors;
}

export async function updateProductInquiry(req, res) {
  if (!validId(req.params.id)) {
    return res.status(404).json({ status: false, message: "Product inquiry not found." });
  }

  const errors = validatePartial(req.body);
  if (Object.keys(errors).length) {
    return res.status(400).json({
      status: false,
      message: "Please fix the highlighted fields.",
      errors,
    });
  }

  const before = await ProductInquiry.findById(req.params.id).lean();
  if (!before) {
    return res.status(404).json({ status: false, message: "Product inquiry not found." });
  }

  const inquiry = await ProductInquiry.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: "after",
    runValidators: true,
  }).lean();

  if (!inquiry) {
    return res.status(404).json({ status: false, message: "Product inquiry not found." });
  }

  if (inquiry.status !== before.status && NOTIFY_STATUSES.includes(inquiry.status)) {
    await sendEmailQuietly(() =>
      sendInquiryStatusEmail(inquiry.email, inquiry, inquiry.status),
    );
  }

  return res.json({ status: true, data: inquiry });
}
