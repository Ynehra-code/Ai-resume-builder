/**
 * Gemini API utility
 * Uses the Gemini 2.0 Flash model for fast resume generation.
 * Set REACT_APP_GEMINI_KEY in your .env file.
 */

const API_KEY = process.env.REACT_APP_GEMINI_KEY;
const MODEL   = 'gemini-3.1-flash-lite';
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;
const STREAM_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:streamGenerateContent?alt=sse&key=${API_KEY}`;

/**
 * Generate a full resume JSON from user inputs.
 * Returns a structured object the UI can render.
 */
export async function generateResume({ name, email, phone, location, github, portfolio, jobTitle, jobDescription, skills, experience, education }) {
  const prompt = `
You are an expert resume writer. Generate a professional, ATS-optimized resume in valid JSON format only.
No markdown, no explanation, no code fences — pure JSON only.

Candidate details:
- Name: ${name}
- Email: ${email}
- Phone: ${phone}
- Location: ${location}
- GitHub: ${github || 'N/A'}
- Portfolio: ${portfolio || 'N/A'}
- Target role: ${jobTitle}
- Skills: ${skills}
- Experience/Projects: ${experience}
- Education: ${education}

Job description to tailor for:
${jobDescription}

Return exactly this JSON shape:
{
  "summary": "2-3 sentence professional summary tailored to the job",
  "skills": ["skill1", "skill2", ...],
  "experience": [
    {
      "title": "Role title",
      "company": "Company or Project name",
      "duration": "Date range",
      "location": "City or Remote",
      "bullets": ["Achievement bullet 1", "Achievement bullet 2", "Achievement bullet 3"]
    }
  ],
  "education": [
    {
      "degree": "Degree name",
      "institution": "Institution name",
      "year": "Year range",
      "detail": "CGPA or relevant detail"
    }
  ],
  "certifications": ["cert1", "cert2"]
}

Rules:
- Every bullet point must start with a strong action verb (Built, Developed, Reduced, Improved, etc.)
- Quantify results wherever possible
- Keep it ATS-friendly: no tables, no icons, plain keywords from the job description
- Skills list: order by relevance to the job description
- Summary: include the exact job title from the listing
`;

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 2048 }
    })
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err?.error?.message || 'Gemini API error');
  }

  const data = await res.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const clean = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

/**
 * Streaming version — calls onChunk(text) for each token.
 * Used for the "Improve bullet" feature.
 */
export async function streamImprove({ bullet, jobTitle, onChunk, onDone }) {
  const prompt = `Rewrite this resume bullet point for a ${jobTitle} role.
Make it more impactful: start with a strong action verb, add metrics/results if possible, keep it under 120 characters.
Original: "${bullet}"
Return ONLY the improved bullet, nothing else.`;

  const res = await fetch(STREAM_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.5, maxOutputTokens: 200 }
    })
  });

  if (!res.ok) throw new Error('Stream error');

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop();
    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      try {
        const json = JSON.parse(line.slice(6));
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        if (text) onChunk(text);
      } catch {}
    }
  }
  onDone?.();
}

/**
 * Score a resume against a job description.
 * Returns { score, feedback[] }
 */
export async function scoreResume({ resumeText, jobDescription }) {
  const prompt = `You are an ATS and recruiter expert. Score this resume against the job description.
Return ONLY valid JSON, no markdown, no explanation.

Resume:
${resumeText}

Job Description:
${jobDescription}

Return:
{
  "score": <number 0-100>,
  "matched_keywords": ["keyword1", "keyword2"],
  "missing_keywords": ["keyword1", "keyword2"],
  "feedback": ["Actionable tip 1", "Actionable tip 2", "Actionable tip 3"]
}`;

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.3, maxOutputTokens: 800 }
    })
  });

  if (!res.ok) throw new Error('Score API error');
  const data = await res.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const clean = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}
