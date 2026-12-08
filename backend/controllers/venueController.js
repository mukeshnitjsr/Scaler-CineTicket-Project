const Venue = require("../models/Venue");

exports.createVenue = async (req, res) => {
  try {
    const { venueName, location, contactNumber, contactEmail } = req.body;
    // owner comes from the token, not the body
    const venue = await Venue.create({
      venueName,
      location,
      contactNumber,
      contactEmail,
      managedBy: req.userId,
      approved: false,
    });
    res.status(201).json({ success: true, message: "Venue registered successfully.", data: venue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.listAllVenues = async (req, res) => {
  try {
    const venues = await Venue.find().populate("managedBy", "fullName email");
    res.status(200).json({ success: true, message: "All venues fetched.", data: venues });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.listVenuesByVendor = async (req, res) => {
  try {
    if (req.userRole !== "admin" && req.params.vendorId !== req.userId) {
      return res.status(403).json({ success: false, message: "You can only view your own venues." });
    }
    const venues = await Venue.find({ managedBy: req.params.vendorId });
    res.status(200).json({ success: true, message: "Vendor venues fetched.", data: venues });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.modifyVenue = async (req, res) => {
  try {
    const { venueId, venueName, location, contactNumber, contactEmail, approved } = req.body;

    const venue = await Venue.findById(venueId);
    if (!venue) {
      return res.status(404).json({ success: false, message: "Venue not found." });
    }

    if (req.userRole === "admin") {
      // admin only toggles approval
      if (approved !== undefined) venue.approved = approved;
    } else if (req.userRole === "vendor") {
      if (venue.managedBy.toString() !== req.userId) {
        return res.status(403).json({ success: false, message: "You can only edit your own venues." });
      }
      // vendors can't approve their own venue
      if (venueName !== undefined) venue.venueName = venueName;
      if (location !== undefined) venue.location = location;
      if (contactNumber !== undefined) venue.contactNumber = contactNumber;
      if (contactEmail !== undefined) venue.contactEmail = contactEmail;
    } else {
      return res.status(403).json({ success: false, message: "You do not have permission to perform this action." });
    }

    await venue.save();
    res.status(200).json({ success: true, message: "Venue updated." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.removeVenue = async (req, res) => {
  try {
    const venue = await Venue.findById(req.params.venueId);
    if (!venue) {
      return res.status(404).json({ success: false, message: "Venue not found." });
    }
    if (req.userRole !== "admin" && venue.managedBy.toString() !== req.userId) {
      return res.status(403).json({ success: false, message: "You can only remove your own venues." });
    }
    await Venue.findByIdAndDelete(req.params.venueId);
    res.status(200).json({ success: true, message: "Venue removed." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
