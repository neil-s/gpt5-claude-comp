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

    const prompt = `Generate a ${environment} script for: ${task}

Environment: ${environment === 'ms365' ? 'Microsoft 365 PowerShell' : 'Google Workspace Apps Script'}
Task: ${task}

Provide executable code with comments.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert IT administrator who generates clean, executable scripts for common administrative tasks.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 1000,
      temperature: 0.7,
    });

    const script = completion.choices[0].message.content;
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