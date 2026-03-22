const express = require("express");
const { body } = require("express-validator");
const {
createPost,
getPosts,
getPostBySlug,
updatePost,
deletePost
} = require("../controllers/postController");
const { protect } = require("../middlewares/authMiddleware");
const { adminOnly } = require("../middlewares/adminMiddleware");

const router = express.Router();

// Public
router.get("/", getPosts);
router.get("/:slug", getPostBySlug);

// Admin protected
router.post(
"/",
protect,
adminOnly,
[
body("title").notEmpty().withMessage("Title is required"),
body("content").notEmpty().withMessage("Content is required")
],
createPost
);

router.put("/:id", protect, adminOnly, updatePost);
router.delete("/:id", protect, adminOnly, deletePost);

module.exports = router;