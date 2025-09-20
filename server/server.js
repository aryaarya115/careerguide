// 1. Import necessary packages
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { Client } from 'pg';
import { GoogleGenerativeAI } from '@google/generative-ai';
import path from 'path';
import { fileURLToPath } from 'url';

// 2. Setup Express App
const app = express();
app.use(cors()); // Enable communication between frontend and backend
app.use(express.json()); // Allow server to read JSON data from requests

// Replicate __dirname functionality in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve static files from the 'client' directory
app.use(express.static(path.join(__dirname, '../client')));

// 3. Configure Database and Gemini clients
const dbClient = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'career_guide_db',
    password: 'kk350046', // IMPORTANT: Change this!
    port: 5432,
});
dbClient.connect();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// 4. Create the API Endpoint
app.post('/api/roadmap', async (req, res) => {
    try {
        // Get user input from the request
        const { jobField, jobRole, dreamCompany, education, skills, goalType, prepTime } = req.body;

        // Save the request to the database
        const dbQuery = `
            INSERT INTO roadmap_requests(job_field, job_role, dream_company, education, skills, goal_type, prep_time)
            VALUES($1, $2, $3, $4, $5, $6, $7)
        `;
        await dbClient.query(dbQuery, [jobField, jobRole, dreamCompany, education, skills, goalType, prepTime]);
        
        // --- AI Prompt Engineering ---
        const prompt = `
            You are an elite career coach. Create a hyper-personalized career roadmap.
            **User Profile:**
            - Goal: ${goalType}
            - Target Role: ${jobRole} in the field of ${jobField}
            - Dream Company: ${dreamCompany}
            - Timeframe: ${prepTime}
            - Current Education: ${education}
            - Current Skills: ${skills}
            
            **Your Task:**
            Based on this profile, generate a detailed roadmap. The output MUST be a JSON object with these exact keys: "roadmap", "skills_to_improve", "top_companies", "certifications_and_labs".
            - "roadmap": An array of objects, each with "step_title" and "action_items".
            - "skills_to_improve": An array of objects, each with "skill_name" and "reason".
            - "top_companies": An array of strings listing companies for this role.
            - "certifications_and_labs": An array of objects, each with "name" and "type" (e.g., "Certification" or "Lab").
        `;

        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash-latest", // Updated model name
            generationConfig: {
                responseMimeType: "application/json",
            }
        });

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const roadmapData = JSON.parse(response.text());
        
        // Send the AI-generated roadmap back to the frontend
        res.json(roadmapData);

    } catch (error) {
        console.error('An error occurred:', error);
        res.status(500).json({ error: 'Failed to generate roadmap. Please try again.' });
    }
});


// 5. Start the Server
const PORT = 5001;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

