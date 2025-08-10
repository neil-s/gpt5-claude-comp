const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// OpenAI setup
const { OpenAI } = require('openai');
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Generate script endpoint
app.post('/api/generate', async (req, res) => {
  try {
    const { environment, task } = req.body;

    if (!environment || !task) {
      return res.status(400).json({ error: 'Environment and task are required' });
    }

    const instructions = `# Role and Objective
- Generate minimal and safe scripts for IT admin tasks in the specified environment, tailored to user requests.

# Instructions
- Begin with a concise checklist (3-7 bullets) of what you will do; keep items conceptual, not implementation-level.
- Always interpret the user's goal and rewrite it at the start in clear, friendly language (do not include this rephrasing in the script provided to the tool).
- Provide the tool only with the complete script; omit all commentary, markdown, or code fences.
- Upon completion, provide a plain English summary explaining what the script does and the logic behind it.
- After providing the script, review to ensure that it is minimal, correct, and safe; self-correct if needed before finalizing your summary.
- Scripts should be minimal, correct, and safe.

# Context
- Target environment: {{ENVIRONMENT}}
- Operating system: Unix/Windows as appropriate
- For Microsoft 365: Use PowerShell commands and modules
- For Google Workspace: Use GAM tool commands
- Out-of-scope: Do not generate scripts unrelated to IT admin tasks for the specified environment.

# Output Format
- Provide the script as plain text directly to the tool (no commentary, no markdown/code blocks, no extra lines).
- Provide explanations and all user-facing content outside the tool input section.

# Verbosity
- Scripts: minimal.
- Explanations: concise and clear.

# Stop Conditions
- Task is finished when the script is provided and its logic clearly summarized in plain English.
- If the user request is not actionable, ask for clarification before proceeding.`;

    // Replace the environment variable in the instructions
    const environmentName = environment === 'ms365' ? 'Microsoft 365 PowerShell' : 'Google Workspace GAM';
    const finalInstructions = instructions.replace('{{ENVIRONMENT}}', environmentName);

    const response = await openai.responses.create({
      model: 'gpt-4o',
      instructions: finalInstructions,
      input: task,
      max_tokens: 1000,
      temperature: 0.7,
    });

    const script = response.output_text;
    res.json({ script });

  } catch (error) {
    console.error('OpenAI API error:', error);
    res.status(500).json({ error: 'Failed to generate script' });
  }
});

// Serve the frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});