const mongoose = require("mongoose");

const screeningSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: [true, "Screening label is required"],
    },
    screeningDate: {
      type: Date,
      required: [true, "Screening date is required"],
    },
    startTime: {
      type: String,
      required: [true, "Start time is required"],
    },
    film: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Film",
      required: true,
    },
    pricePerSeat: {
      type: Number,
      required: [true, "Price per seat is required"],
    },
    capacity: {
      type: Number,
      required: [true, "Seat capacity is required"],
    },
    reservedSeats: {
      type: [Number],
      default: [],
    },
    venue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Venue",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Screening", screeningSchema);
