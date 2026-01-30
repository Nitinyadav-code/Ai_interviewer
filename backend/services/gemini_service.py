from google import genai
from google.genai import types
import os
from dotenv import load_dotenv
import json

load_dotenv()

class GeminiService:
    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("GEMINI_API_KEY environment variable not set")
        self.client = genai.Client(api_key=api_key)
        self.model = "gemini-2.5-flash"

    async def generate_response(self, prompt: str) -> str:
        """
        Generates a simple text response.
        """
        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt
            )
            return response.text
        except Exception as e:
            print(f"Error generating response: {e}")
            return "I'm sorry, I encountered an error extracting that information."

    async def generate_interview_questions(self, resume_text: str, job_description: str, count: int = 5, interview_type: str = "Technical Interview") -> list[str]:
        """
        Generates interview questions based on resume, JD, and interview type.
        """
        
        type_instructions = {
            "Technical Interview": "Focus strictly on hard skills, coding capabilities, system design, and technical problem-solving.",
            "Managerial / Tech-Manager Round": "Focus on leadership style, team management, conflict resolution, project delivery, and stakeholder communication.",
            "HR Interview Round": "Focus on culture fit, behavioral traits, soft skills, career motivations, and workplace adaptability."
        }
        
        specific_instruction = type_instructions.get(interview_type, "Focus on assessing the candidate for the role.")

        prompt = f"""
        You are an expert recruiter conducting a {interview_type}. 
        {specific_instruction}
        
        Based on the following Resume and Job Description, generate {count} relevant questions.
        
        Resume:
        {resume_text}
        
        Job Description:
        {job_description}
        
        Return the output as a JSON list of strings.
        Example: ["Question 1", "Question 2"]
        """
        
        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=list[str]
                )
            )
            cleaned_json = self._clean_json(response.text)
            return json.loads(cleaned_json)
        except Exception as e:
            print(f"Error generating questions: {e}")
            return []

    async def generate_evaluation(self, job_description: str, qa_list: list) -> dict:
        """
        Evaluates the interview performance based on the transcript and JD.
        """
        transcript_text = "\n".join([f"Q: {qa['question']}\nA: {qa['answer']}" for qa in qa_list])
        
        prompt = f"""
        You are an expert technical interviewer. Evaluate the candidate based on the following:
        
        Job Description:
        {job_description}
        
        Interview Transcript:
        {transcript_text}
        
        Provide the output in the following JSON format:
        {{
            "score": <integer_0_to_100>,
            "recommendation": "<'Hire', 'Strong Hire', 'No Hire', 'Leaning No'>",
            "summary": "<2-3 evaluations sentences>",
            "strengths": ["<strength_1>", "<strength_2>", ...],
            "weaknesses": ["<weakness_1>", "<weakness_2>", ...]
        }}
        """
        
        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json"
                )
            )
            cleaned_json = self._clean_json(response.text)
            return json.loads(cleaned_json)
        except Exception as e:
            print(f"Error evaluating interview: {e}")
            return {"error": "Failed to generate evaluation"}

    def _clean_json(self, text: str) -> str:
        text = text.strip()
        if text.startswith("```json"):
            text = text[7:]
        if text.startswith("```"):
            text = text[3:]
        if text.endswith("```"):
            text = text[:-3]
        return text.strip()

    async def generate_ats_report(self, resume_text: str, job_description: str) -> dict:
        """
        Analyzes the resume against the JD and generates an optimized LaTeX version.
        """
        latex_template = r"""
\documentclass[a4paper,11pt]{article}
\usepackage[a4paper,margin=0.3in]{geometry}
\usepackage{enumitem}
\usepackage[hidelinks]{hyperref}
\usepackage{titlesec}
\usepackage{xcolor}

\pagestyle{empty}
\setlength{\parindent}{0pt}
\setlength{\parskip}{2pt}

% Section formatting
\titleformat{\section}
{\large\bfseries\color{black}}{}{0em}{}[\titlerule]

\begin{document}
\begin{center}
{\LARGE \textbf{<NAME>}}\\
\vspace{2pt}
\href{mailto:<EMAIL>}{<EMAIL>} \,\textbar\ \, <PHONE> \,\textbar\ \, 
\href{<LINKEDIN_URL>}{LinkedIn} \,\textbar\ \, 
\href{<GITHUB_URL>}{GitHub} \,\textbar\ \, <LOCATION>
\end{center}
%-------------------- Summary --------------------
\section*{Summary}
<SUMMARY>
%-------------------- Education --------------------
\section*{Education}
<EDUCATION_ENTRIES>
%-------------------- Technical Skills --------------------
\section*{Technical Skills}
<SKILLS_ENTRIES>
%-------------------- Projects --------------------
\section*{Projects }
<PROJECT_ENTRIES>
%-------------------- Internships --------------------
\section*{Internships}
<INTERNSHIP_ENTRIES>
%-------------------- Certificates --------------------
\section*{Certificates}
<CERTIFICATE_ENTRIES>
%-------------------- Achievements --------------------
\section*{Achievements }
<ACHIEVEMENT_ENTRIES>

\end{document}
        """

        prompt = f"""
        You are an expert ATS (Applicant Tracking System) optimizer. 
        
        Job Description:
        {job_description}
        
        Candidate Resume Content:
        {resume_text}
        
        Task 1: Analyze the match between the Resume and JD.
        Task 2: Identify missing keywords that are critical for the JD but missing in the Resume.
        Task 3: REWRITE the candidate's resume content to fit into the provided LaTeX structure. 
                - You MUST use the exact LaTeX structure provided below.
                - You MUST populate it with the Candidate's ACTUAL information from their resume.
                - You SHOULD optimize the phrasing (Summary, Project descriptions) to include relevant keywords from the JD where truthful.
                - CRITICAL: You MUST escape all LaTeX special characters in the content (e.g., convert "&" to "\&", "%" to "\%", "$" to "\$", "#" to "\#", "_" to "\_").
                - If a section (like Internships) is missing in the source resume, omit that section or leave it textually empty but keep the structure valid.
                - Replicate the formatting styles (bolding key terms, dates aligned right) as seen in the template logic.
        
        LaTeX Template Pattern:
        {latex_template}
        
        Return the output as a valid JSON object:
        {{
            "score": <integer_0_to_100>,
            "missing_keywords": ["<keyword1>", "<keyword2>", ...],
            "latex_code": "<FULL_VALID_LATEX_CODE_STRING>"
        }}
        """
        
        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json"
                )
            )
            cleaned_json = self._clean_json(response.text)
            return json.loads(cleaned_json)
        except Exception as e:
            print(f"Error generating ATS report: {e}")
            # print(f"Raw Response: {response.text}") # Debug
            return {"score": 0, "missing_keywords": ["Error parsing AI response"], "latex_code": "Error generating code."}

gemini_service = GeminiService()
