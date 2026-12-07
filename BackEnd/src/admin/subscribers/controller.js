import { createCrudHandlers } from "../crud.js";
import Subscriber from "./model.js";
import {
  addSubscriberToSegment,
  deleteSubscriberContact,
  removeSubscriberFromSegment,
} from "../../utils/resend.js";

async function syncSegmentOnStatusChange(before, item) {
  if (before.status === item.status) return;

  try {
    if (item.status === "Active") {
      const synced = await addSubscriberToSegment(item.email);
      if (synced) {
        await Subscriber.updateOne(
          { _id: item._id },
          { $set: { segmentSyncedAt: new Date() } },
        );
      }
      return;
    }

    if (before.status === "Active" || item.segmentSyncedAt) {
      const removed = await removeSubscriberFromSegment(item.email);
      if (removed) {
        await Subscriber.updateOne(
          { _id: item._id },
          { $set: { segmentSyncedAt: null } },
        );
      }
    }
  } catch (error) {
    console.error(
      `Resend contact sync failed for ${item.email}:`,
      error.message,
    );
  }
}

async function removeContactFromResend(item) {
  try {
    await deleteSubscriberContact(item.email);
  } catch (error) {
    console.error(
      `Resend contact delete failed for ${item.email}:`,
      error.message,
    );
  }
}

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
  onUpdated: syncSegmentOnStatusChange,
  onRemoved: removeContactFromResend,
});
