const { validationResult } = require("express-validator");
const slugify = require("slugify");
const Post = require("../models/post");

// CREATE (admin)
exports.createPost = async (req, res) => {
try {
const errors = validationResult(req);
if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

const { title, slug, content, excerpt, coverImage, status, tags } = req.body;

const finalSlug = (slug || slugify(title || "", { lower: true, strict: true })).trim();

if (!title || !content) {
return res.status(400).json({ message: "title and content are required" });
}

if (!finalSlug) {
return res.status(400).json({ message: "slug is required (or provide a valid title)" });
}

// prevent duplicate slug
const existing = await Post.findOne({ slug: finalSlug });
if (existing) {
return res.status(400).json({ message: "Slug already exists. Use another title/slug." });
}

const post = await Post.create({
title,
slug: finalSlug,
content,
excerpt: excerpt || "",
coverImage: coverImage || "",
status: status || "draft", // "draft" | "published"
tags: Array.isArray(tags) ? tags : [],
author: req.user.id
});

res.status(201).json({ message: "Post created", post });
} catch (error) {
res.status(500).json({ message: "Server error", error: error.message });
}
};

// READ ALL (public)
exports.getPosts = async (req, res) => {
try {
const posts = await Post.find({ status: "published" })
.populate("author", "name email")
.sort({ createdAt: -1 });

res.status(200).json({ count: posts.length, posts });
} catch (error) {
res.status(500).json({ message: "Server error", error: error.message });
}
};

// READ ONE BY SLUG (public)
exports.getPostBySlug = async (req, res) => {
try {
const post = await Post.findOne({ slug: req.params.slug, status: "published" })
.populate("author", "name email");

if (!post) return res.status(404).json({ message: "Post not found" });

res.status(200).json({ post });
} catch (error) {
res.status(500).json({ message: "Server error", error: error.message });
}
};

// UPDATE (admin)
exports.updatePost = async (req, res) => {
try {
const { id } = req.params;
const updates = { ...req.body };

const post = await Post.findById(id);
if (!post) return res.status(404).json({ message: "Post not found" });

// Optional: only owner admin can edit
// if (post.author.toString() !== req.user.id) return res.status(403).json({ message: "Not allowed" });

// if title changed and slug not provided, regenerate slug
if (updates.title && !updates.slug) {
updates.slug = slugify(updates.title, { lower: true, strict: true });
}

// enforce enum manually if provided
if (updates.status && !["draft", "published"].includes(updates.status)) {
return res.status(400).json({ message: "Invalid status. Use draft or published." });
}

Object.assign(post, updates);
await post.save();

res.status(200).json({ message: "Post updated", post });
} catch (error) {
res.status(500).json({ message: "Server error", error: error.message });
}
};

// DELETE (admin)
exports.deletePost = async (req, res) => {
try {
const { id } = req.params;
const post = await Post.findById(id);

if (!post) return res.status(404).json({ message: "Post not found" });

// Optional: only owner admin can delete
// if (post.author.toString() !== req.user.id) return res.status(403).json({ message: "Not allowed" });

await post.deleteOne();

res.status(200).json({ message: "Post deleted" });
} catch (error) {
res.status(500).json({ message: "Server error", error: error.message });
}
};