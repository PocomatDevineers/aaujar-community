import { createCrudHandlers } from "../crud.js";
import GalleryItem from "./model.js";

export const {
  list: listGalleryAdmin,
  get: getGalleryItem,
  create: createGalleryItem,
  update: updateGalleryItem,
  remove: deleteGalleryItem,
} = createCrudHandlers({
  Model: GalleryItem,
  label: "Gallery item",
  required: ["src", "cat", "title"],
  sort: { order: 1, createdAt: -1 },
});
