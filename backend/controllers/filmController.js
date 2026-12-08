const Film = require("../models/Film");

exports.createFilm = async (req, res) => {
  try {
    const { name, synopsis, runtime, category, language, launchDate, coverImage } = req.body;
    const film = await Film.create({ name, synopsis, runtime, category, language, launchDate, coverImage });
    res.status(201).json({ success: true, message: "Film added successfully.", data: film });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.listFilms = async (req, res) => {
  try {
    const films = await Film.find().sort({ launchDate: -1 });
    res.status(200).json({ success: true, message: "Films retrieved.", data: films });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getFilmById = async (req, res) => {
  try {
    const film = await Film.findById(req.params.id);
    if (!film) {
      return res.status(404).json({ success: false, message: "Film not found." });
    }
    res.status(200).json({ success: true, message: "Film details fetched.", data: film });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.modifyFilm = async (req, res) => {
  try {
    const { filmId, name, synopsis, runtime, category, language, launchDate, coverImage } = req.body;
    const updateData = { name, synopsis, runtime, category, language, launchDate, coverImage };
    Object.keys(updateData).forEach((key) => updateData[key] === undefined && delete updateData[key]);

    const film = await Film.findByIdAndUpdate(filmId, updateData, { new: true });
    if (!film) {
      return res.status(404).json({ success: false, message: "Film not found." });
    }
    res.status(200).json({ success: true, message: "Film updated.", data: film });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.removeFilm = async (req, res) => {
  try {
    await Film.findByIdAndDelete(req.body.filmId);
    res.status(200).json({ success: true, message: "Film removed." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
