# Roblox Job Interview Simulator — Project Handoff Doc

## Project Overview

A multiplayer Roblox game where players compete in AI-judged job interviews. Inspired by the game "AI Interrogation" (roblox.com/games/112441463632689) which made an estimated $100k+ from a simple room + text box + AI mechanic.

**Core loop:** Up to 6 players join a server → take turns being interviewed by an AI boss → boss judges answers in realtime → highest score wins the job → round repeats.

---

## Monetization Model

- **25 Robux entry fee per session** (proven by AI Interrogation game)
- Gamepasses:
  - Cheat Answers (hints) — ~99 Robux
  - VIP Outfit (boss likes you more) — ~149 Robux
  - Private Server — ~100 Robux
  - Unlimited Tries — ~249 Robux

**Revenue estimate at scale:** AI Interrogation had 533k players × 25 robux + gamepasses = estimated RM 450,000–517,000 to one solo dev.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Game client | Roblox Studio (Lua) |
| Game server | Roblox (auto-hosted, free) |
| Backend middleware | Node.js + Express |
| Backend hosting | Railway.app (free tier) |
| AI | OpenAI GPT-4o-mini API |

---

## Architecture

```
Roblox Client
    ↓  (RemoteEvent: SendAnswer)
Roblox Server Script
    ↓  (HTTP POST)
Node.js Backend (Railway.app)
    ↓  (API call)
OpenAI GPT-4o-mini
    ↓  (reaction + score)
Back to Roblox → Boss NPC reacts
```

---

## What's Been Set Up (Local)

- Node.js v24.16.0 installed on PC (C:\Users\mudza)
- Folder created: `C:\Users\mudza\interview-backend`
- Packages installed: `express`, `openai`, `cors`
- `index.js` created (needs OpenAI API key filled in)
- Roblox Studio: HTTP Requests enabled in Experience Settings > Security
- Roblox Studio: `ReplicatedStorage > SendAnswer` RemoteEvent created
- Roblox Studio: `ServerScriptService > InterviewServer` script created

---

## Backend Code (index.js)

Save this at `C:\Users\mudza\interview-backend\index.js`

```javascript
const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: "YOUR_OPENAI_API_KEY" // replace this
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

app.listen(3000, () => console.log("Backend running on port 3000"));
```

---

## Roblox Server Script (InterviewServer)

Place in `ServerScriptService > InterviewServer`

```lua
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local HttpService = game:GetService("HttpService")

local SendAnswer = ReplicatedStorage:WaitForChild("SendAnswer")

SendAnswer.OnServerEvent:Connect(function(player, answer)
    local response = HttpService:RequestAsync({
        Url = "YOUR_BACKEND_URL_HERE", -- replace with Railway.app URL after deploy
        Method = "POST",
        Headers = {
            ["Content-Type"] = "application/json"
        },
        Body = HttpService:JSONEncode({
            answer = answer,
            player = player.Name
        })
    })
    
    local data = HttpService:JSONDecode(response.Body)
    SendAnswer:FireClient(player, data.reaction, data.score)
end)
```

---

## Remaining Build Order

### Step 1 — Finish & test backend locally
- Fill in `YOUR_OPENAI_API_KEY` in index.js
- Run `node index.js` in terminal → should say "Backend running on port 3000"
- Test with Postman or curl: POST to `http://localhost:3000/interview` with body `{"answer": "I work well under pressure", "player": "TestUser"}`

### Step 2 — Deploy backend to Railway.app
- Go to railway.app → New Project → Deploy from GitHub or upload folder
- Set environment variable: `OPENAI_API_KEY = your key`
- Get the public URL (e.g. `https://interview-backend.railway.app`)
- Replace `YOUR_BACKEND_URL_HERE` in Roblox script with `/interview` appended

### Step 3 — Build the map
- Keep it simple: 4 walls, floor, ceiling, desk, 2 chairs
- Or grab a free office from Roblox Toolbox (search "modern office", filter free, sort by most taken)

### Step 4 — Build the GUI
- ScreenGui with a TextBox for player to type answer
- Submit button that fires SendAnswer RemoteEvent
- TextLabel to display boss reaction after submission

### Step 5 — Round system script
- Counts players in server
- Picks one player at a time to be interviewed
- 10 questions per round
- Tracks scores, announces winner

### Step 6 — Boss NPC
- Dummy NPC at desk using default Roblox rig
- 3 animations: approve (nod), reject (shake head), shocked (stand up)
- All available free in Roblox Animation Library

### Step 7 — Gamepasses
- Set up in Roblox Creator Hub
- Script checks if player owns pass before granting perks

### Step 8 — Publish & market
- Publish game on Roblox
- Record the funniest AI reactions
- Post clips on TikTok — this is the main growth channel

---

## OpenAI Setup

- Account: nuh.mateen11@gmail.com (already created)
- Model to use: `gpt-4o-mini` (cheapest, good enough)
- Cost: ~$0.75 per 1M input tokens (basically free at small scale)
- API key: generated during setup — stored securely by you
- Billing: add credit at platform.openai.com > Billing

---

## Key Decisions Made

- Skipped animations/cinematics for MVP — add after launch when making money
- Using OpenAI over Anthropic — cheaper for this use case
- Backend on Railway.app — free tier sufficient to start
- Max 6 players per server — Roblox auto-spins new servers as needed
- No complex map needed — the AI mechanic IS the game

---

## Reference Games

- **AI Interrogation** — roblox.com/games/112441463632689 — direct inspiration, made ~$100k solo
- **PAPER PLANES** — roblox.com/games/94877808062580 — casual viral game reference

---

## Notes for Claude Code

- All backend work is Node.js, no framework complexity
- Roblox scripting is Lua — straightforward for simple game logic
- Priority order: backend working → GUI → round system → boss NPC → polish
- Do not over-engineer the map, focus on AI interaction quality
- The system prompt for the boss is the most important thing to tune for funny reactions
