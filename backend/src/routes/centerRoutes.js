import { Router } from "express";
import { getCenterInfo } from "../controllers/centerController.js";

const router = Router();

router.get("/", getCenterInfo);

export default router;
