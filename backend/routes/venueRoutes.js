const router = require("express").Router();
const verifyToken = require("../middlewares/verifyToken");
const requireRole = require("../middlewares/requireRole");
const validate = require("../middlewares/validate");
const {
  createVenueRules,
  modifyVenueRules,
  vendorIdParamRules,
  venueIdParamRules,
} = require("../validators/venueValidators");
const {
  createVenue,
  listAllVenues,
  listVenuesByVendor,
  modifyVenue,
  removeVenue,
} = require("../controllers/venueController");

router.post("/", verifyToken, requireRole("vendor"), createVenueRules, validate, createVenue);
router.get("/", verifyToken, requireRole("admin"), listAllVenues);
router.get("/vendor/:vendorId", verifyToken, requireRole("vendor", "admin"), vendorIdParamRules, validate, listVenuesByVendor);
router.put("/", verifyToken, requireRole("vendor", "admin"), modifyVenueRules, validate, modifyVenue);
router.delete("/:venueId", verifyToken, requireRole("vendor", "admin"), venueIdParamRules, validate, removeVenue);

module.exports = router;
