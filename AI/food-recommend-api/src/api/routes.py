from fastapi import APIRouter
from src.models.schemas import QueryRequest
from src.services.recommender import recommend_food
from .nutrition import router as nutrition_router
from src.services.food_db import get_top_foods, get_food_detail, get_all_categories, get_count_foods
from fastapi import Query
router = APIRouter()

@router.get("/categories")
def list_categories():
    """
    Lấy danh sách tất cả category (kèm ảnh)
    """
    data = get_all_categories()
    return {"count": len(data), "results": data}

@router.post("/recommend")
def recommend(req: QueryRequest):
    # print("Request:", req)
    results = recommend_food(req.query, top_k=req.top_k, alpha=req.alpha)
    # print("Results:", results)
    return {"query": req.query, "results": results}

router.include_router(nutrition_router)

@router.get("/top-foods")
def top_foods(
    limit: int = Query(6, ge=1, le=50),
    offset: int = Query(0, ge=0),  # 🆕 thêm offset để phân trang
    category_id: int | None = Query(None),
    category: str | None = Query(None),
):
    """
    Lấy danh sách món ăn (có thể lọc theo category_id hoặc category).
    Hỗ trợ phân trang bằng limit và offset.
    """
    data = get_top_foods(limit=limit, offset=offset, category=category, category_id=category_id)
    return {"count": len(data), "results": data}


@router.get("/foods/{food_id}")
def food_detail(food_id: int):
    """
    Lấy chi tiết món ăn theo ID
    """
    data = get_food_detail(food_id)
    if not data:
        raise HTTPException(status_code=404, detail="Không tìm thấy món ăn")
    return data

@router.get("/count")
def food_count():
    return {"total_foods": get_count_foods()}