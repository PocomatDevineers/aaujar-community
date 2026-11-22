import { createCrudHandlers } from "../crud.js";
import GeneralInquiry from "./model.js";

export const {
  list: listGeneralInquiriesAdmin,
  get: getGeneralInquiry,
  create: createGeneralInquiryAdmin,
  update: updateGeneralInquiry,
  remove: deleteGeneralInquiry,
} = createCrudHandlers({
  Model: GeneralInquiry,
  label: "General inquiry",
  required: ["name", "email"],
});
