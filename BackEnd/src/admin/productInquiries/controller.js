import { createCrudHandlers } from "../crud.js";
import ProductInquiry from "./model.js";

export const {
  list: listProductInquiriesAdmin,
  get: getProductInquiry,
  create: createProductInquiryAdmin,
  update: updateProductInquiry,
  remove: deleteProductInquiry,
} = createCrudHandlers({
  Model: ProductInquiry,
  label: "Product inquiry",
  required: ["productName", "customerName", "email"],
});
