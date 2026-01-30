from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv
import json

load_dotenv()

app = FastAPI(title="AI Interview Taker")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "AI Interview Taker API is running"}

@app.get("/health")
def health_check():
    return {"status": "ok"}

from services.resume_parser import ResumeParser
from services.gemini_service import gemini_service
from pydantic import BaseModel
from fastapi import UploadFile, File, HTTPException

class QuestionRequest(BaseModel):
    resume_text: str
    job_description: str
    count: int = 5
    interview_type: str = "Technical Interview"

@app.post("/api/upload-resume")
async def upload_resume(file: UploadFile = File(...)):
    text = await ResumeParser.parse_file(file)
    if not text:
        raise HTTPException(status_code=400, detail="Could not parse resume file")
    return {"text": text, "filename": file.filename}

@app.post("/api/generate-questions")
async def generate_questions(request: QuestionRequest):
    questions = await gemini_service.generate_interview_questions(
        request.resume_text, 
        request.job_description, 
        request.count,
        request.interview_type
    )
    return {"questions": questions}
class EvaluationRequest(BaseModel):
    job_description: str
    qa_list: list[dict] # [{"question": "...", "answer": "..."}]

from sqlalchemy.orm import Session
from database import get_db, engine
import models
from fastapi import Depends

from auth import router as auth_router, get_current_user
app.include_router(auth_router, tags=["auth"])

models.Base.metadata.create_all(bind=engine)

@app.post("/api/evaluate")
async def evaluate_interview(
    request: EvaluationRequest, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user) # Require Auth
):
    # 1. Generate Evaluation
    evaluation = await gemini_service.generate_evaluation(
        request.job_description,
        request.qa_list
    )
    
    # 2. Save to DB (Linked to User)
    db_result = models.InterviewResult(
        user_id=current_user.id, # Link to current user
        job_description=request.job_description,
        transcript_summary=json.dumps(request.qa_list),
        score=evaluation.get("score", 0),
        recommendation=evaluation.get("recommendation", "N/A"),
        feedback_summary=evaluation.get("summary", ""),
        strengths=json.dumps(evaluation.get("strengths", [])),
        weaknesses=json.dumps(evaluation.get("weaknesses", []))
    )
    db.add(db_result)
    db.commit()
    db.refresh(db_result)
    
    return evaluation


@app.get("/api/history")
def get_user_history(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    results = db.query(models.InterviewResult).filter(models.InterviewResult.user_id == current_user.id).all()
    
    # Sort by ID desc (newest first)
    results.reverse() 
    
    history = []
    for res in results:
        history.append({
            "id": res.id,
            "date": res.created_at.isoformat(),
            "score": res.score,
            "recommendation": res.recommendation,
            "role": res.job_description[:50] + "..." # Snippet
        })
    return history

@app.get("/api/interview/{interview_id}")
def get_interview_detail(
    interview_id: int, 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(get_current_user)
):
    result = db.query(models.InterviewResult).filter(
        models.InterviewResult.id == interview_id,
        models.InterviewResult.user_id == current_user.id
    ).first()
    
    if not result:
        raise HTTPException(status_code=404, detail="Interview not found")
        
    return {
        "id": result.id,
        "date": result.created_at.isoformat(),
        "job_description": result.job_description,
        "score": result.score,
        "recommendation": result.recommendation,
        "summary": result.feedback_summary,
        "strengths": json.loads(result.strengths) if result.strengths else [],
        "weaknesses": json.loads(result.weaknesses) if result.weaknesses else [],
        "transcript": json.loads(result.transcript_summary) if result.transcript_summary else []
    }

from fastapi import Form
@app.post("/api/ats-check")
async def check_ats_score(
    file: UploadFile = File(...), 
    job_description: str = Form(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    try:
        resume_text = await ResumeParser.parse_file(file)
        if not resume_text:
             raise HTTPException(status_code=400, detail="Could not extract text from resume.")
             
        ats_result = await gemini_service.generate_ats_report(resume_text, job_description)
        
        # Save to DB
        db_record = models.ATSResult(
            user_id=current_user.id,
            job_description=job_description,
            score=ats_result.get("score", 0),
            missing_keywords=json.dumps(ats_result.get("missing_keywords", [])),
            latex_code=ats_result.get("latex_code", "")
        )
        db.add(db_record)
        db.commit()
        db.refresh(db_record)
        
        # Append ID to response so frontend knows it's saved
        ats_result["id"] = db_record.id
        
        return ats_result
    except Exception as e:
        print(f"ATS Error: {e}")
        raise HTTPException(status_code=500, detail="ATS analysis failed.")

@app.get("/api/ats-history")
def get_ats_history(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    results = db.query(models.ATSResult).filter(models.ATSResult.user_id == current_user.id).all()
    results.reverse()
    
    history = []
    for res in results:
        history.append({
            "id": res.id,
            "date": res.created_at.isoformat(),
            "score": res.score,
            "role": res.job_description[:50] + "...",
            "missing_keywords": json.loads(res.missing_keywords) if res.missing_keywords else [],
            "latex_code": res.latex_code
        })
    return history

