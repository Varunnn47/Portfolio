# Varun Goud - Portfolio

Personal portfolio of Varun Goud, an AI/ML engineer and full-stack developer building AI-driven applications, REST APIs, and AI agents.

**Live site:** https://varunnn47.github.io/Portfolio/

## Built with

React, Vite, Tailwind CSS, and Framer Motion. Deployed to GitHub Pages by GitHub Actions on every push to `main`.

## Run locally

```bash
npm install
npm run dev
```

## Updating content

Projects, experience, certifications, skills, and contact links all live in [`src/Data/portfolioData.js`](src/Data/portfolioData.js). The resume is [`public/Varun-Goud-Resume.pdf`](public/Varun-Goud-Resume.pdf).

## Chatbot

The "Ask about Varun" chat runs entirely in the browser, with no API key or server. It searches a knowledge base built from `portfolioData.js`, so edits there update its answers too. Topic answers and keywords are in [`src/chat/knowledge.js`](src/chat/knowledge.js), and the search is in [`src/chat/answer.js`](src/chat/answer.js).
