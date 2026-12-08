const router = require("express").Router();
const verifyToken = require("../middlewares/verifyToken");
const requireRole = require("../middlewares/requireRole");
const validate = require("../middlewares/validate");
const { createFilmRules, modifyFilmRules, removeFilmRules } = require("../validators/filmValidators");
const {
  createFilm,
  listFilms,
  getFilmById,
  modifyFilm,
  removeFilm,
} = require("../controllers/filmController");

router.post("/", verifyToken, requireRole("admin"), createFilmRules, validate, createFilm);
router.get("/", listFilms);
router.get("/:id", getFilmById);
router.put("/", verifyToken, requireRole("admin"), modifyFilmRules, validate, modifyFilm);
router.delete("/", verifyToken, requireRole("admin"), removeFilmRules, validate, removeFilm);

module.exports = router;
