from fastapi import APIRouter, BackgroundTasks
from src.services.recommender_service import recommender

router = APIRouter()
is_training = False

EMBED_FILE = "enhanced_food_embeddings.pt"


def background_retrain():
    global is_training
    is_training = True
    try:
        # GHI ĐÈ FILE embeddings cũ
        new_embeddings = recommender.retrain_embeddings(
            force=True, 
            save_path=EMBED_FILE
        )

        # Cập nhật vào RAM để sử dụng ngay
        recommender.corpus_embeddings = new_embeddings

        print("➡️ Training hoàn tất & đã ghi đè enhanced_food_embeddings.pt")
    finally:
        is_training = False


@router.post("/retrain")
async def retrain(background_tasks: BackgroundTasks):
    if is_training:
        return {"message": "Đang huấn luyện, vui lòng đợi..."}
    
    background_tasks.add_task(background_retrain)
    return {"message": "Đã bắt đầu huấn luyện lại embeddings!"}

@router.get("/status")
async def status():
    return {
        "is_training": is_training,
        "message": "Đang huấn luyện..." if is_training else "Đã sẵn sàng"
    }
