import { Router } from "express";

const router = Router();

router.use("/auth", (req, res, next) => {
  const { role } = req.params;

  if (role === "admin") {
    res.redirect("/admin");
  }

  next();
});
