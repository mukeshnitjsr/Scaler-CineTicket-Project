const router = require("express").Router();
const verifyToken = require("../middlewares/verifyToken");
const requireRole = require("../middlewares/requireRole");
const validate = require("../middlewares/validate");
const {
  createScreeningRules,
  modifyScreeningRules,
  removeScreeningRules,
  byVenueRules,
  byFilmRules,
  detailsRules,
} = require("../validators/screeningValidators");
const {
  createScreening,
  modifyScreening,
  removeScreening,
  getScreeningsByVenue,
  getVenuesByFilm,
  getScreeningById,
} = require("../controllers/screeningController");

router.post("/", verifyToken, requireRole("vendor", "admin"), createScreeningRules, validate, createScreening);
router.put("/", verifyToken, requireRole("vendor", "admin"), modifyScreeningRules, validate, modifyScreening);
router.post("/remove", verifyToken, requireRole("vendor", "admin"), removeScreeningRules, validate, removeScreening);
router.post("/by-venue", byVenueRules, validate, getScreeningsByVenue);
router.post("/by-film", byFilmRules, validate, getVenuesByFilm);
router.post("/details", detailsRules, validate, getScreeningById);

module.exports = router;
