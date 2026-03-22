const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
{
title: {
type: String,
required: true,
trim: true
},
slug: {
type: String,
required: true,
unique: true,
lowercase: true
},
content: {
type: String,
required: true
},
excerpt: {
type: String,
default: ""
},
coverImage: {
type: String,
default: ""
},
author: {
type: mongoose.Schema.Types.ObjectId,
ref: "User",
required: true
},
status: {
type: String,
enum: ["draft", "published"],
default: "draft"
},
tags: [String]
},
{ timestamps: true }
);

module.exports = mongoose.model("Post", postSchema);