from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON, Boolean
from sqlalchemy.orm import relationship
import datetime
from app.db.session import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    role = Column(String, nullable=False) # teacher, admin, student
    name = Column(String, nullable=False)
    encrypted_email = Column(String, unique=True, index=True)

    # Relationships
    metrics = relationship("StudentMetrics", back_populates="student")
    predictions = relationship("Prediction", back_populates="student")
    interventions = relationship("Intervention", back_populates="student")

class Intervention(Base):
    __tablename__ = "interventions"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"))
    type = Column(String) # 1-on-1 Meeting, Resources, etc.
    notes = Column(String)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    risk_score_at_intervention = Column(Float)
    is_completed = Column(Boolean, default=False)

    # Relationships
    student = relationship("User", back_populates="interventions")

class StudentMetrics(Base):
    __tablename__ = "student_metrics"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"))
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    avg_grade = Column(Float)
    attendance_rate = Column(Float)
    assignments_missing = Column(Integer)
    login_frequency = Column(Float)
    submission_lag = Column(Float)

    # Relationships
    student = relationship("User", back_populates="metrics")

class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"))
    risk_score = Column(Float)
    feature_importance_json = Column(JSON) # Stores SHAP values as JSONB in Postgres
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    student = relationship("User", back_populates="predictions")
