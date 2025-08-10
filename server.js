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

// Custom tool definitions
const tools = {
  ms365: [
    {
      type: 'function',
      name: 'execute_ms365_script',
      description: 'Execute a PowerShell script for Microsoft 365 administration',
      parameters: {
        type: 'object',
        properties: {
          script: {
            type: 'string',
            description: 'The PowerShell script to execute'
          }
        },
        required: ['script'],
        additionalProperties: false
      },
      strict: true
    }
  ],
  google: [
    {
      type: 'function', 
      name: 'execute_gam_script',
      description: 'Execute a bash script using GAM for Google Workspace administration',
      parameters: {
        type: 'object',
        properties: {
          script: {
            type: 'string',
            description: 'The bash script using GAM commands to execute'
          }
        },
        required: ['script'],
        additionalProperties: false
      },
      strict: true
    }
  ]
};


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
- Always interpret the user's goal and rewrite it at the start in clear, friendly language.
- Generate the appropriate script and then call the execution tool with that script.
- Upon completion, provide a plain English summary explaining what the script does and the logic behind it.
- Scripts should be minimal, correct, and safe.

# Context
- Target environment: ${environment === 'ms365' ? 'Microsoft 365 PowerShell' : 'Google Workspace GAM'}
- Operating system: Unix/Windows as appropriate
- For Microsoft 365: Use PowerShell commands and modules, then call execute_ms365_script
- For Google Workspace: Use GAM tool commands, then call execute_gam_script
- Out-of-scope: Do not generate scripts unrelated to IT admin tasks for the specified environment.

# Tool Usage Requirements
- ALWAYS call the appropriate execution tool with your generated script
- Use execute_ms365_script for Microsoft 365 PowerShell scripts
- Use execute_gam_script for Google Workspace GAM scripts
- Pass the complete script as the 'script' parameter

# Verbosity
- Scripts: minimal.
- Explanations: concise and clear.

# Stop Conditions
- Task is finished when the script is generated, passed to the execution tool, and logic is clearly summarized in plain English.`;

    // Get the appropriate tools for this environment
    const environmentTools = tools[environment] || [];

    const response = await openai.responses.create({
      model: 'gpt-5',
      instructions: instructions,
      input: task,
      tools: environmentTools,
      max_output_tokens: 1000,
      reasoning: { level: 'basic' }
    });

    // Return the raw API response for display
    res.json({ 
      response: response
    });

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