import { Router } from "express";
import {
  createSubscriberAdmin,
  deleteSubscriber,
  getSubscriber,
  listSubscribersAdmin,
  updateSubscriber,
} from "./controller.js";

const router = Router();

router.get("/", listSubscribersAdmin);
router.get("/:id", getSubscriber);
router.post("/", createSubscriberAdmin);
router.patch("/:id", updateSubscriber);
router.delete("/:id", deleteSubscriber);

export default router;
