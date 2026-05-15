from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import re
import math
import pypdf
from io import BytesIO
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import re
import math

app = FastAPI(title="AI Career Intelligence API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("Loading NLP Embedding Model (all-MiniLM-L6-v2)...")
try:
    model = SentenceTransformer('all-MiniLM-L6-v2')
    print("Model loaded successfully.")
except Exception as e:
    print("Failed to load model:", e)

# Predefined skill ontology for extraction
KNOWN_SKILLS = [
    "python", "java", "c++", "javascript", "typescript", "angular", "react", "vue",
    "node.js", "express", "fastapi", "django", "flask", "spring boot", "aws", "gcp", "azure",
    "kubernetes", "docker", "terraform", "ci/cd", "machine learning", "deep learning",
    "nlp", "computer vision", "tensorflow", "pytorch", "scikit-learn", "pandas", "numpy",
    "sql", "postgresql", "mysql", "mongodb", "redis", "elasticsearch", "kafka", "spark",
    "hadoop", "airflow", "mlops", "langchain", "llms", "generative ai", "rag", "prompt engineering"
]

ROLES = {
    "AI Engineer": ["machine learning", "deep learning", "nlp", "computer vision", "tensorflow", "pytorch", "llms", "rag", "generative ai"],
    "Data Scientist": ["machine learning", "scikit-learn", "pandas", "numpy", "sql", "statistics", "data analysis"],
    "Backend Engineer": ["python", "java", "node.js", "fastapi", "django", "sql", "postgresql", "aws", "docker", "kubernetes"],
    "Frontend Engineer": ["javascript", "typescript", "angular", "react", "vue", "html", "css", "tailwind"],
    "Full Stack Engineer": ["javascript", "typescript", "angular", "react", "node.js", "python", "sql", "aws"]
}

# MatchRequest is removed because we use Form and File for multipart data

class SemanticSearchRequest(BaseModel):
    query: str
    jobs: List[dict]

def extract_skills(text: str) -> List[str]:
    text_lower = text.lower()
    found_skills = []
    for skill in KNOWN_SKILLS:
        pattern = r'\b' + re.escape(skill) + r'\b'
        if re.search(pattern, text_lower):
            found_skills.append(skill)
    return found_skills

@app.post("/api/match")
async def match_resume_to_job(resume_file: UploadFile = File(...), job_description: str = Form(...)):
    if not resume_file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    
    # Read PDF Content
    content = await resume_file.read()
    try:
        pdf_reader = pypdf.PdfReader(BytesIO(content))
        resume_text = ""
        for page in pdf_reader.pages:
            text = page.extract_text()
            if text:
                resume_text += text + " "
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not read PDF file: {str(e)}")

    if not resume_text.strip():
        raise HTTPException(status_code=400, detail="Could not extract any text from the uploaded PDF.")

    # 1. NLP Skill Extraction
    resume_skills = set(extract_skills(resume_text))
    job_skills = set(extract_skills(job_description))
    
    overlapping_skills = list(resume_skills.intersection(job_skills))
    missing_skills = list(job_skills - resume_skills)

    # 2. Semantic Embedding Generation & Cosine Similarity
    embeddings = model.encode([resume_text, job_description])
    sim_score = cosine_similarity([embeddings[0]], [embeddings[1]])[0][0]
    
    # Scale score intuitively (cosine similarity ranges -1 to 1, usually 0 to 1 for positive text)
    # A score of 0.5+ is usually very good for raw text comparison.
    scaled_score = max(0, min(100, int((sim_score * 100) * 1.5))) # Slight bump for UX
    if scaled_score > 100: scaled_score = 100

    # 3. AI Job Role Classification
    jd_embedding = embeddings[1]
    best_role = "Software Engineer"
    best_role_score = -1
    
    for role, keywords in ROLES.items():
        role_text = " ".join(keywords)
        role_emb = model.encode([role_text])[0]
        score = cosine_similarity([jd_embedding], [role_emb])[0][0]
        if score > best_role_score:
            best_role_score = score
            best_role = role

    confidence = "High" if best_role_score > 0.45 else "Medium" if best_role_score > 0.3 else "Low"

    # 4. Generate AI Insights
    insights = []
    if scaled_score >= 80:
        insights.append(f"You are strongly aligned with {best_role} roles.")
    if "rag" in job_skills or "llms" in job_skills:
        insights.append("This role focuses on cutting-edge Generative AI. High market demand.")
    if len(missing_skills) > 0:
        insights.append(f"Consider highlighting these missing skills: {', '.join(missing_skills[:3])}.")
    if scaled_score < 50:
        insights.append("Consider tailoring your resume to better match the semantic structure of this JD.")

    return {
        "match_percentage": scaled_score,
        "overlapping_skills": overlapping_skills,
        "missing_skills": missing_skills,
        "detected_role": best_role,
        "role_confidence": confidence,
        "insights": insights
    }

@app.post("/api/semantic-search")
def semantic_search(req: SemanticSearchRequest):
    if not req.query or not req.jobs:
        return {"results": []}

    query_emb = model.encode([req.query])[0]
    
    results = []
    for job in req.jobs:
        jd = job.get('description', '')
        if jd:
            jd_emb = model.encode([jd])[0]
            score = cosine_similarity([query_emb], [jd_emb])[0][0]
            results.append({
                "job_id": job.get("id"),
                "score": float(score)
            })
    
    results.sort(key=lambda x: x["score"], reverse=True)
    return {"results": results}
