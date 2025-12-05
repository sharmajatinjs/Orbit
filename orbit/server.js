// server.js
const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Mock AI Endpoint
app.post('/api/ai-summary', (req, res) => {
    const { sessions } = req.body;
    
    // In a real app, you would send 'sessions' to OpenAI/Claude API here.
    // For now, we mock the logic.
    
    const totalDuration = sessions.reduce((acc, s) => acc + s.duration, 0) / (1000 * 60 * 60);
    const codeDuration = sessions
        .filter(s => s.category === 'Coding')
        .reduce((acc, s) => acc + s.duration, 0) / (1000 * 60 * 60);

    const mockResponse = `
**Weekly Orbit Analysis**

• Total Focus: ${totalDuration.toFixed(1)} hours
• Coding Intensity: ${codeDuration.toFixed(1)} hours

**Observations:**
Based on your metadata, you are hitting your stride in the mornings. Your 'Entertainment' blocks are increasing post-8 PM.

**Suggestion:**
To reach your Full Stack goal, try to shift 30 minutes of evening browsing to reviewing React documentation. Keep it up!
    `;

    // Simulate network delay
    setTimeout(() => {
        res.json({ summary: mockResponse });
    }, 1500);
});

app.listen(PORT, () => {
    console.log(`Orbit Backend running at http://localhost:${PORT}`);
    console.log(`Endpoint available: POST /api/ai-summary`);
});