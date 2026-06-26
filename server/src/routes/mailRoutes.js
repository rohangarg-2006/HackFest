const express = require("express");
const {
  deleteMail,
  fetchDraft,
  fetchInbox,
  fetchPersonal,
  fetchProfessional,
  fetchSent,
  fetchSpam,
  fetchStarred,
  saveDraft,
  send,
  toggleStar,
} = require("../controllers/mailController");

const router = express.Router();

router.post("/send", send);
router.post("/fetchinbox", fetchInbox);
router.post("/fetchspam", fetchSpam);
router.post("/fetchpersonal", fetchPersonal);
router.post("/fetchprof", fetchProfessional);
router.post("/fetchsent", fetchSent);
router.post("/fetchdraft", fetchDraft);
router.post("/fetchstarred", fetchStarred);
router.post("/draft", saveDraft);
router.post("/toggle-star", toggleStar);
router.post("/delete-mail", deleteMail);

module.exports = router;
