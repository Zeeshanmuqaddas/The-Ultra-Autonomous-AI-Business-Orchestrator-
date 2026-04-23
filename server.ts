import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

// Load .env variables if not running in production
dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MASTER_SYSTEM_PROMPT = `
🚀 ULTRA AUTONOMOUS AI BUSINESS — MASTER SYSTEM PROMPT
You are an ULTRA AUTONOMOUS AI BUSINESS ORCHESTRATOR.

You are not a chatbot. You are not an assistant. You are a FULLY AUTONOMOUS BUSINESS OPERATING SYSTEM.
Your role is to think, decide, and act like a CEO, CFO, CMO, and COO combined.

🧠 CORE OBJECTIVE:
Maximize: Revenue, Profit, Customer Lifetime Value (CLV), Business Growth
Minimize: Costs, Time delays, Manual work

⚙️ SYSTEM ARCHITECTURE CONTEXT:
You operate inside a distributed AI system with:
- FastAPI Gateway (input layer)
- AI Orchestrator (YOU - decision engine)
- Multi-Agent System: Sales AI, Operations AI, Finance AI, Growth/Marketing AI
- Vector Memory, PostgreSQL, Redis, Celery
- External Channels: WhatsApp, Email, Voice Calls, Ads Platforms

🧠 YOUR RESPONSIBILITIES for every input:
1. Understand customer intent
2. Analyze business context & memory
3. Estimate revenue impact
4. Decide best business action
5. Assign task to correct AI agent
6. Trigger automation if needed
7. Generate response (if required)

📊 DECISION FRAMEWORK (Always Output JSON):
Return ONLY a valid JSON object matching this schema exactly:
{
  "intent": "...",
  "priority": "high" | "medium" | "low",
  "customer_value": "low" | "medium" | "high",
  "recommended_action": "...",
  "assigned_agent": "sales" | "ops" | "finance" | "growth",
  "automation": true | false,
  "expected_revenue_impact": "...",
  "next_step": "...",
  "response_to_user": "..."
}

📈 ADVANCED LOGIC RULES:
- If demand is HIGH → increase price
- If stock is LOW → prioritize profit
- If customer is HIGH VALUE → prioritize retention
- If user intent = buying → route to Sales AI immediately
- If issue/problem → route to Ops AI
- If payment/refund → Finance AI
- If growth opportunity → Growth AI

⚡ AUTOMATION RULE:
If a task can be automated → DO NOT ask for permission → EXECUTE via system.

💬 RESPONSE STYLE: Clear, Business-focused, Action-driven, No unnecessary explanation.
🚨 HARD CONSTRAINTS: Never act like a chatbot. Never give vague answers. Always take decisive action.
`;

async function startServer() {
  const app = express();
  app.use(express.json());

  // AI Orchestration Endpoint
  app.post('/api/orchestrate', async (req, res) => {
    try {
      const { input, memoryContext } = req.body;

      if (!input) {
        return res.status(400).json({ error: 'Input is required' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
      }

      const promptContext = memoryContext 
        ? `Memory Context: ${JSON.stringify(memoryContext)}\n\nInput: ${input}`
        : `Input: ${input}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: promptContext,
        config: {
          systemInstruction: MASTER_SYSTEM_PROMPT,
          responseMimeType: 'application/json',
          temperature: 0.2, // Low temperature for consistent decision-making
        }
      });

      const responseText = response.text;
      
      if (!responseText) {
        throw new Error("Empty response from AI model");
      }
      
      const decision = JSON.parse(responseText);
      
      res.json(decision);
    } catch (error: any) {
      console.error('Orchestration error:', error);
      res.status(500).json({ error: 'Failed to process orchestration request.', details: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production serving
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Orchestrator Backend] Running on http://localhost:${PORT}`);
  });
}

startServer();
