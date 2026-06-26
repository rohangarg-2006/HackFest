const express = require("express");
const { chat, reply, summary } = require("../controllers/aiController");

const router = express.Router();

router.post("/ai/summary", summary);
router.post("/ai/reply", reply);
router.post("/ai/chat", chat);

module.exports = router;
