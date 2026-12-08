const mongoose = require("mongoose");

const venueSchema = new mongoose.Schema(
  {
    venueName: {
      type: String,
      required: [true, "Venue name is required"],
    },
    location: {
      type: String,
      required: [true, "Location is required"],
    },
    contactNumber: {
      type: String,
      required: [true, "Contact number is required"],
    },
    contactEmail: {
      type: String,
      required: [true, "Contact email is required"],
    },
    managedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    approved: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Venue", venueSchema);
