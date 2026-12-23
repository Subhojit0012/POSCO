import { Router } from "express";

const router = Router();

// user profile
router.get("/profile");

// profile update
router.patch("/profile/update");

// properties
router.get("/properties");

// property details
router.get("/properties/:id");

export default router;