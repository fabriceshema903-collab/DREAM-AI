import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

app.use(express.json({ limit: "30kb" }));
app.use(express.static("public"));

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

app.get("/api/status", (_req, res) => {
  res.json({ ready: Boolean(ai) });
});

app.post("/api/opportunities", async (req, res) => {
  if (!ai) {
    return res.status(503).json({
      error: "Gemini is not connected yet. Add your API key to the .env file and restart DREAM AI."
    });
  }

  const {
    grade = "",
    school = "",
    country = "",
    subjects = "",
    interests = "",
    ambition = ""
  } = req.body || {};

  const profile = { grade, school, country, subjects, interests, ambition };
  const values = Object.values(profile).map(v => String(v).trim());

  if (values.some(v => !v)) {
    return res.status(400).json({ error: "Please complete every field before searching." });
  }

  if (values.some(v => v.length > 500)) {
    return res.status(400).json({ error: "Please keep each answer under 500 characters." });
  }

  const prompt = `
You are DREAM AI, a careful student opportunity discovery and advice assistant.
The student's information is temporary and is provided only for this request.

STUDENT PROFILE
- Current grade / education level: ${grade}
- Current school: ${school}
- Country: ${country}
- Academic combination / subjects: ${subjects}
- Interests: ${interests}
- Future plans: ${ambition}

TASK
Use Google Search to find current, real opportunities relevant to this student.
Look for scholarships, university programmes, competitions, internships, fellowships,
research programmes, youth programmes, and useful learning programmes.

Return a clear, concise report with:
1. A short introduction explaining the search.
2. Up to 8 relevant opportunities. For EACH one include:
   - Opportunity name and provider
   - Category and location
   - A 1-3 sentence plain-language explanation
   - Who can apply / key eligibility requirements
   - Funding or benefits, only if verified
   - Deadline, only if verified; otherwise say "Not confirmed — check the official page"
   - Official application or programme URL
   - Match assessment: "Likely eligible", "Possibly eligible", or "Preparation opportunity"
3. A short section called "My advice for you" with 3 practical next steps.

ACCURACY RULES
- Prefer official university, government, foundation, and programme websites.
- Never invent an opportunity, deadline, funding amount, eligibility rule, or URL.
- Do not claim the student is eligible unless the official requirements support that conclusion.
- If age, grade, nationality, or other information is missing from the official page, say so.
- Exclude expired opportunities when you can establish that they are closed.
- If you cannot find enough verified opportunities, say so rather than filling the list with guesses.
- Make it clear that students must confirm details on the official website before applying.
- Use simple, encouraging language suitable for secondary-school and university students.
`;

  try {
    const interaction = await ai.interactions.create({
      model: MODEL,
      input: prompt,
      tools: [{ type: "google_search" }]
    });

    const answer = interaction.output_text || "Gemini returned no text. Please try again.";
    const sources = [];

    for (const step of interaction.steps || []) {
      if (step.type !== "model_output") continue;
      for (const block of step.content || []) {
        for (const annotation of block.annotations || []) {
          if (annotation.type === "url_citation" && annotation.url) {
            sources.push({
              title: annotation.title || annotation.url,
              url: annotation.url
            });
          }
        }
      }
    }

    const uniqueSources = [...new Map(sources.map(s => [s.url, s])).values()];
    res.json({ answer, sources: uniqueSources });
  } catch (error) {
    console.error("Gemini request failed:", error);
    res.status(500).json({
      error: "DREAM AI could not complete the search. Check your API key, model access and internet connection, then try again."
    });
  }
});

app.listen(PORT, () => {
  console.log(`DREAM AI is running at http://localhost:${PORT}`);
});
