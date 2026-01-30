from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
import datetime

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    
    interviews = relationship("InterviewResult", back_populates="owner")
    ats_results = relationship("ATSResult", back_populates="owner")

class InterviewResult(Base):
    __tablename__ = "interview_results"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id")) # Link to User
    
    owner = relationship("User", back_populates="interviews")

    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    job_description = Column(Text)
    transcript_summary = Column(Text) # JSON string of Q&A
    score = Column(Integer)
    recommendation = Column(String)
    feedback_summary = Column(Text) # The Executive Summary
    strengths = Column(Text) # JSON string
    weaknesses = Column(Text) # JSON string

class ATSResult(Base):
    __tablename__ = "ats_results"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    
    owner = relationship("User", back_populates="ats_results")

    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    job_description = Column(Text)
    score = Column(Integer)
    missing_keywords = Column(Text) # JSON string
    latex_code = Column(Text)
