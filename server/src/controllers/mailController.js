const { classifyEmail } = require("../services/aiService");
const { findUserByEmail, findUserByName } = require("../services/userService");

function normalizeMail(mail) {
  return {
    sender: mail.sender || "",
    reciever: mail.reciever || "",
    subject: mail.subject || "",
    message: mail.message || mail.messageBody || "",
    date: mail.date || "",
    time: mail.time || "",
  };
}

function sameMail(a, b) {
  const left = normalizeMail(a);
  const right = normalizeMail(b);
  return (
    left.sender === right.sender &&
    left.reciever === right.reciever &&
    left.subject === right.subject &&
    left.message === right.message &&
    left.date === right.date &&
    left.time === right.time
  );
}

function removeMailFromCollection(collection = [], mail) {
  return collection.filter((item) => !sameMail(item, mail));
}

async function send(req, res) {
  try {
    const { sender, reciever, subject, messageBody } = req.body || {};
    if (!sender || !reciever || !subject || !messageBody) {
      return res.status(400).json({ error: "sender, reciever, subject and messageBody are required" });
    }

    const fromUser = await findUserByEmail(sender);
    const toUser = await findUserByEmail(reciever);

    if (!fromUser || !toUser) {
      return res.status(404).json({ error: "Sender or receiver not found" });
    }

    const now = new Date();
    const mail = {
      sender,
      reciever,
      subject,
      message: messageBody,
      date: now.toLocaleDateString(),
      time: now.toLocaleTimeString(),
    };

    toUser.all.push(mail);
    toUser.received.push(mail);
    fromUser.sent.push(mail);

    try {
      const category = await classifyEmail(mail.message);
      if (category.includes("spam")) {
        toUser.spam.push(mail);
      } else if (category.includes("personal")) {
        toUser.personal.push(mail);
      } else {
        toUser.professional.push(mail);
      }
    } catch (_error) {
      toUser.professional.push(mail);
    }

    const senderSaved = await fromUser.save();
    const receiverSaved = await toUser.save();

    return res.json({
      message: "Mail sent",
      sender: senderSaved,
      receiver: receiverSaved,
    });
  } catch (error) {
    console.error("Send failed:", error);
    return res.status(500).json({ error: "Failed to send mail" });
  }
}

async function fetchByCollection(req, res, fieldName) {
  try {
    const user = await findUserByName(req.body?.name);
    if (!user) return res.status(404).json({ error: "User not found" });
    return res.json(user[fieldName] || []);
  } catch (error) {
    console.error(`Fetch ${fieldName} failed:`, error);
    return res.status(500).json({ error: `Failed to fetch ${fieldName}` });
  }
}

async function fetchInbox(req, res) {
  return fetchByCollection(req, res, "received");
}

async function fetchSpam(req, res) {
  return fetchByCollection(req, res, "spam");
}

async function fetchPersonal(req, res) {
  return fetchByCollection(req, res, "personal");
}

async function fetchProfessional(req, res) {
  return fetchByCollection(req, res, "professional");
}

async function fetchSent(req, res) {
  return fetchByCollection(req, res, "sent");
}

async function fetchDraft(req, res) {
  return fetchByCollection(req, res, "draft");
}

async function fetchStarred(req, res) {
  return fetchByCollection(req, res, "starred");
}

async function saveDraft(req, res) {
  try {
    const owner = req.body?.owner || req.body?.sender;
    const user = await findUserByName(owner);

    if (!user) return res.status(404).json({ error: "User not found" });

    const draftMail = {
      sender: req.body?.senderEmail || user.email || "",
      reciever: req.body?.recipient || req.body?.reciever || "",
      subject: req.body?.subject || "",
      message: req.body?.messageBody || req.body?.message || "",
      date: req.body?.date || new Date().toLocaleDateString(),
      time: req.body?.time || new Date().toLocaleTimeString(),
      isDraft: true,
    };

    user.draft.push(draftMail);
    await user.save();

    return res.json({ message: "Draft saved", draft: draftMail });
  } catch (error) {
    console.error("Draft save failed:", error);
    return res.status(500).json({ error: "Failed to save draft" });
  }
}

async function toggleStar(req, res) {
  try {
    const { name, mail, starred } = req.body || {};
    if (!name || !mail) {
      return res.status(400).json({ error: "name and mail are required" });
    }

    const user = await findUserByName(name);
    if (!user) return res.status(404).json({ error: "User not found" });

    const mailData = normalizeMail(mail);
    const existingIndex = user.starred.findIndex((item) => sameMail(item, mailData));

    if (Boolean(starred)) {
      if (existingIndex === -1) {
        user.starred.push(mailData);
      }
    } else if (existingIndex !== -1) {
      user.starred.splice(existingIndex, 1);
    }


    await user.save();

    return res.json({
      message: Boolean(starred) ? "Starred" : "Unstarred",
      starred: user.starred,
    });
  } catch (error) {
    console.error("Toggle star failed:", error);
    return res.status(500).json({ error: "Failed to toggle star" });
  }
}

async function deleteMail(req, res) {
  try {
    const { name, mail } = req.body || {};
    if (!name || !mail) {
      return res.status(400).json({ error: "name and mail are required" });
    }

    const user = await findUserByName(name);
    if (!user) return res.status(404).json({ error: "User not found" });

    const mailData = normalizeMail(mail);

    user.received = removeMailFromCollection(user.received, mailData);
    user.sent = removeMailFromCollection(user.sent, mailData);
    user.all = removeMailFromCollection(user.all, mailData);
    user.professional = removeMailFromCollection(user.professional, mailData);
    user.personal = removeMailFromCollection(user.personal, mailData);
    user.spam = removeMailFromCollection(user.spam, mailData);
    user.draft = removeMailFromCollection(user.draft, mailData);
    user.starred = removeMailFromCollection(user.starred, mailData);

    await user.save();

    return res.json({ message: "Mail deleted" });
  } catch (error) {
    console.error("Delete mail failed:", error);
    return res.status(500).json({ error: "Failed to delete mail" });
  }
}

module.exports = {
  send,
  fetchInbox,
  fetchSpam,
  fetchPersonal,
  fetchProfessional,
  fetchSent,
  fetchDraft,
  fetchStarred,
  saveDraft,
  toggleStar,
  deleteMail,
};
