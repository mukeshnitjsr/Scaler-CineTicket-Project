const mongoose = require("mongoose");

const filmSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Film name is required"],
      trim: true,
    },
    synopsis: {
      type: String,
      required: [true, "Synopsis is required"],
    },
    runtime: {
      type: Number,
      required: [true, "Runtime in minutes is required"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
    },
    language: {
      type: String,
      required: [true, "Language is required"],
    },
    launchDate: {
      type: Date,
      required: [true, "Launch date is required"],
    },
    coverImage: {
      type: String,
      required: [true, "Cover image URL is required"],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Film", filmSchema);
