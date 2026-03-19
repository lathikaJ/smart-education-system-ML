from pydantic import BaseModel
from typing import Optional

class InterventionCreate(BaseModel):
    student_id: int
    type: str # 1-on-1 Meeting, Resources, etc.
    notes: Optional[str] = None

class InterventionResponse(BaseModel):
    id: int
    student_id: int
    type: str
    risk_score_at_intervention: float
    is_completed: bool

    class Config:
        from_attributes = True
