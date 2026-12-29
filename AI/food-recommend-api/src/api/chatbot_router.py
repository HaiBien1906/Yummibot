from fastapi import APIRouter, HTTPException
from src.types.chatbot_types import ChatRequest, ChatResponse, DishInfo
from src.services.chatbot_api import ChatbotService

router = APIRouter()

chatbot_service = ChatbotService()

@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(req: ChatRequest):
    try:
        # ✔ FIX lỗi chính: phải await
        result = await chatbot_service.chat(req.message, req.conversation_id)

        dishes = [DishInfo(**d) for d in result["dishes"]]

        return ChatResponse(
            response=result["response"],
            dishes=dishes,
            conversation_id=result["conversation_id"]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/chat/{conversation_id}")
async def clear_conversation(conversation_id: str):
    success = chatbot_service.clear_conversation(conversation_id)
    return {"success": success, "conversation_id": conversation_id}

@router.get("/chat/{conversation_id}/history")
async def get_history(conversation_id: str):
    history = chatbot_service.get_conversation_history(conversation_id)
    return {"conversation_id": conversation_id, "messages": history}
