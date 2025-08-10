# IT Admin Script Generator - Hackathon MVP (3 Hours)

## Overview
Minimal viable web app for hackathon: IT admins input environment + task, get OpenAI-generated automation scripts. Comparing Claude Code with GPT5 (via cursor)

## Hackathon MVP Features (Bare Minimum)
- Simple form: dropdown (MS365/Google) + textarea (task)
- Generate button
- Display raw OpenAI response
- No styling beyond basic HTML

## Technical Stack (Simplified)
- **Backend**: Node.js + Express + OpenAI API
- **Frontend**: Plain HTML/CSS/JS (no React to save time)
- **Dev Setup**: Single repo, run both from same folder

## Hackathon MVP Implementation (3 Hours)

### File Structure (Minimal)
```
/
├── server.js          # Express server + OpenAI proxy
├── public/
│   ├── index.html     # Single page app
│   ├── style.css      # Basic styling
│   └── script.js      # Frontend JS
├── package.json
└── .env               # OpenAI API key
```

### Implementation Steps
1. **Express Server** (30 min)
   - Basic server with CORS
   - POST /generate endpoint
   - OpenAI API integration

2. **HTML Frontend** (45 min)
   - Form with dropdown + textarea
   - Fetch API call to backend
   - Display results

3. **Integration & Testing** (15 min)
   - Test end-to-end flow
   - Basic error handling

### Simple Prompt Template
```
Generate a [ENVIRONMENT] script for: [TASK]

Environment: [Microsoft 365 PowerShell / Google Workspace Apps Script]
Task: [User input]

Provide executable code with comments.
```

### Environment Variables
```
OPENAI_API_KEY=your_key_here
PORT=3000
```