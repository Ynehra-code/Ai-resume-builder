# ✦ AI Resume Builder

A production-ready React app that generates tailored, ATS-optimized resumes using the **Gemini 3.1-flash-lite** API.

**Live demo:** `[your-vercel-url].vercel.app`

---

## Features

- **AI generation** — Paste a job description, enter your details, get a tailored resume in seconds
- **ATS scoring** — Scores your resume against the JD, shows matched/missing keywords and feedback
- **Bullet improver** — Click ✦ on any bullet to AI-rewrite it with stronger verbs and metrics
- **Inline editing** — Every field on the generated resume is click-to-edit
- **PDF export** — One-click print-to-PDF with clean print styles
- **Streaming output** — Bullet improvements stream token by token

---

## Tech stack

- React 18
- Gemini 3.1-flash-lite Flash API (free tier)
- CSS custom properties (no UI library — fully custom)
- Deployed on Vercel

---

## Getting started

### 1. Clone and install

```bash
git clone https://github.com/Ynehra-code/ai-resume-builder
cd ai-resume-builder
npm install
```

### 2. Set up your API key

Get a free Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

```bash
cp .env.example .env
```

Open `.env` and add your key:

```
REACT_APP_GEMINI_KEY=your_key_here
```

### 3. Run locally

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploying to Vercel

```bash
npm install -g vercel
vercel
```

In the Vercel dashboard → Project Settings → Environment Variables, add:

```
REACT_APP_GEMINI_KEY = your_key_here
```

---

## Project structure

```
src/
├── components/
│   ├── InputForm.jsx       # 3-step form (personal, target role, content)
│   ├── InputForm.css
│   ├── ResumePreview.jsx   # Editable resume + sidebar (score, actions)
│   └── ResumePreview.css
├── utils/
│   └── gemini.js           # generateResume, streamImprove, scoreResume
├── styles/
│   ├── global.css          # Design tokens + reset
│   └── App.css             # App-level layout + states
└── App.jsx                 # State machine: form → loading → preview → error
```

---

## Roadmap

- [ ] Multiple resume templates
- [ ] Cover letter generator
- [ ] Save/load resumes (localStorage)
- [ ] LinkedIn import

---

Built by [Yogesh](https://github.com/Ynehra-code) · Hyderabad, India
