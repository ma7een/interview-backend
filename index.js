const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.post("/interview", async (req, res) => {
  const { answer, player } = req.body;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    max_tokens: 1000,
    messages: [
      {
        role: "system",
        content: `You are a strict corporate boss conducting a job interview.
        Rate the candidate's answer from 1-10.
        React in 1-2 sentences max.
        If answer is bad, be harsh and disappointed.
        If answer is funny, react with shock.
        If answer is good, be impressed but still strict.
        Always end with a score like this: SCORE:7`
      },
      {
        role: "user",
        content: `Candidate answered: ${answer}`
      }
    ]
  });

  const text = response.choices[0].message.content;
  const scoreMatch = text.match(/SCORE:(\d+)/);
  const score = scoreMatch ? parseInt(scoreMatch[1]) : 5;
  const reaction = text.replace(/SCORE:\d+/, "").trim();

  res.json({ reaction, score });
});

module.exports = app;
