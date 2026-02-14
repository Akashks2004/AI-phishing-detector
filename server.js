const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let history = [];

app.post("/scan", (req, res) => {
  const text = req.body.text.toLowerCase();

  let score = 0;
  let reasons = [];

  if (text.includes("urgent")) {
    score += 15;
    reasons.push("Urgency language detected");
  }
  if (text.includes("verify")) {
    score += 15;
    reasons.push("Verification request");
  }
  if (text.includes("password")) {
    score += 20;
    reasons.push("Credential harvesting attempt");
  }
  if (text.includes("bank")) {
    score += 15;
    reasons.push("Financial keyword");
  }
  if (text.includes("click")) {
    score += 10;
    reasons.push("Suspicious call-to-action");
  }
  if (text.includes("login")) {
    score += 10;
    reasons.push("Login request");
  }
  if (text.includes("http")) {
    score += 10;
    reasons.push("External link present");
  }

  let level = "SAFE";
  if (score >= 60) level = "HIGH RISK PHISHING";
  else if (score >= 30) level = "SUSPICIOUS";

  // GPT-style analysis
  let aiTitle = "AI Security Analysis";
  let aiText = "Message appears safe. No strong phishing indicators detected.";

  if (level === "HIGH RISK PHISHING") {
    aiText =
      "This message strongly resembles known phishing attacks. " +
      "Indicators include: " +
      reasons.join(", ") +
      ". Attackers often use these tactics to steal credentials.";
  } else if (level === "SUSPICIOUS") {
    aiText =
      "Some suspicious patterns were found: " +
      reasons.join(", ") +
      ". Recommend verifying sender before interacting.";
  }

  const record = {
    text: req.body.text,
    level,
    score,
    aiText,
    time: new Date().toLocaleTimeString()
  };

  history.unshift(record);

  res.json({ level, score, aiText });
});

app.get("/history", (req, res) => {
  res.json(history.slice(0, 8));
});

app.listen(5000, () => console.log("Server running on port 5000"));
