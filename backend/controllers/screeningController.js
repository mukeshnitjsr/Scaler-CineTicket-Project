const Screening = require("../models/Screening");
const Venue = require("../models/Venue");

// vendor must own the venue (admin skips this)
const assertOwnsVenue = async (venueId, req) => {
  const venue = await Venue.findById(venueId);
  if (!venue) return { error: { status: 404, message: "Venue not found." } };
  if (req.userRole !== "admin" && venue.managedBy.toString() !== req.userId) {
    return { error: { status: 403, message: "You do not manage this venue." } };
  }
  return { venue };
};

exports.createScreening = async (req, res) => {
  try {
    const { label, screeningDate, startTime, film, venue, pricePerSeat, capacity } = req.body;

    const { venue: venueDoc, error } = await assertOwnsVenue(venue, req);
    if (error) return res.status(error.status).json({ success: false, message: error.message });
    if (!venueDoc.approved) {
      return res.status(403).json({ success: false, message: "Venue must be approved before scheduling screenings." });
    }

    await Screening.create({ label, screeningDate, startTime, film, venue, pricePerSeat, capacity });
    res.status(201).json({ success: true, message: "Screening scheduled." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.modifyScreening = async (req, res) => {
  try {
    const { screeningId, venue, ...updateData } = req.body;

    const { error } = await assertOwnsVenue(venue, req);
    if (error) return res.status(error.status).json({ success: false, message: error.message });

    const screening = await Screening.findById(screeningId);
    if (!screening) {
      return res.status(404).json({ success: false, message: "Screening not found." });
    }
    if (screening.venue.toString() !== venue) {
      return res.status(403).json({ success: false, message: "Screening does not belong to this venue." });
    }

    delete updateData.reservedSeats; // seat state is only ever mutated by the booking flow
    await Screening.findByIdAndUpdate(screeningId, updateData);
    res.status(200).json({ success: true, message: "Screening updated." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.removeScreening = async (req, res) => {
  try {
    const screening = await Screening.findById(req.body.screeningId);
    if (!screening) {
      return res.status(404).json({ success: false, message: "Screening not found." });
    }

    const { error } = await assertOwnsVenue(screening.venue, req);
    if (error) return res.status(error.status).json({ success: false, message: error.message });

    await Screening.findByIdAndDelete(req.body.screeningId);
    res.status(200).json({ success: true, message: "Screening cancelled." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getScreeningsByVenue = async (req, res) => {
  try {
    const screenings = await Screening.find({ venue: req.body.venueId }).populate("film");
    res.status(200).json({ success: true, message: "Screenings fetched.", data: screenings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getVenuesByFilm = async (req, res) => {
  try {
    const { film, screeningDate } = req.body;
    const screenings = await Screening.find({ film, screeningDate }).populate("venue");

    const venueMap = new Map();
    for (const screening of screenings) {
      const venueId = screening.venue._id.toString();
      if (!venueMap.has(venueId)) {
        venueMap.set(venueId, { ...screening.venue._doc, screenings: [] });
      }
      venueMap.get(venueId).screenings.push(screening);
    }

    const groupedVenues = Array.from(venueMap.values());

    res.status(200).json({ success: true, message: "Venues with screenings.", data: groupedVenues });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getScreeningById = async (req, res) => {
  try {
    const screening = await Screening.findById(req.body.screeningId)
      .populate("film")
      .populate("venue");

    if (!screening) {
      return res.status(404).json({ success: false, message: "Screening not found." });
    }

    res.status(200).json({ success: true, message: "Screening details.", data: screening });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
