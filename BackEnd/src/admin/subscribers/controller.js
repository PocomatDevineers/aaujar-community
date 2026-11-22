import { createCrudHandlers } from "../crud.js";
import Subscriber from "./model.js";

export const {
  list: listSubscribersAdmin,
  get: getSubscriber,
  create: createSubscriberAdmin,
  update: updateSubscriber,
  remove: deleteSubscriber,
} = createCrudHandlers({
  Model: Subscriber,
  label: "Subscriber",
  required: ["email"],
  unique: { email: "email" },
});
