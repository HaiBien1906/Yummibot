# src/types/chatbot_types.py
from typing import Optional, List
from pydantic import BaseModel

class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None

class DishInfo(BaseModel):
    id: int
    ten_mon: str
    ingredients: Optional[str] = None
    mo_ta: Optional[str] = None
    link: Optional[str] = None
    anh: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    dishes: List[DishInfo]
    conversation_id: str
