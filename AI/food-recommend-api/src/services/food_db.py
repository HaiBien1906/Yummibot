import sqlite3
from pathlib import Path
import pandas as pd
import os

BASE_DIR = Path(__file__).resolve().parents[3]  # Thư mục gốc dự án
DB_PATH = BASE_DIR / "food-recommend-api\\food_data.db"

def get_all_categories():
    conn = sqlite3.connect(DB_PATH)
    df = pd.read_sql_query("SELECT id, category_name, category_image_local FROM categories", conn)
    conn.close()

    # ✅ Chuyển local path sang đường dẫn /static/
    df["category_image_url"] = df["category_image_local"].apply(
        lambda x: f"/static/{os.path.basename(x)}" if x else None
    )

    return df.to_dict(orient="records")

def get_top_foods(limit: int = 6, offset: int = 0, category: str | None = None, category_id: int | None = None):
    conn = sqlite3.connect(DB_PATH)

    base_query = """
        SELECT id, ten_mon, anh, mo_ta, category, views, link
        FROM foods
    """

    params = []

    # Lọc theo category_id hoặc category
    if category_id is not None:
        base_query += " WHERE category_id = ?"
        params.append(category_id)
    elif category:
        base_query += " WHERE category = ?"
        params.append(category)

    # Thêm sắp xếp + phân trang
    base_query += " ORDER BY views DESC LIMIT ? OFFSET ?"
    params.extend([limit, offset])

    df = pd.read_sql_query(base_query, conn, params=params)
    conn.close()

    return df.to_dict(orient="records")


def get_food_detail(food_id: int):
    """Lấy chi tiết 1 món ăn theo ID và tăng views"""
    conn = sqlite3.connect(DB_PATH)

    # --- Lấy dữ liệu món ăn ---
    query = """
        SELECT id, ten_mon, anh, mo_ta, ingredients, ready_html, step_html, category, views, link
        FROM foods
        WHERE id = ?
    """
    df = pd.read_sql_query(query, conn, params=(food_id,))

    if df.empty:
        conn.close()
        return None

    # --- Tăng view lên 1 ---
    update_query = "UPDATE foods SET views = views + 1 WHERE id = ?"
    conn.execute(update_query, (food_id,))
    conn.commit()

    conn.close()

    # Trả về record
    return df.to_dict(orient="records")[0]

def get_count_foods():
    conn = sqlite3.connect(DB_PATH)
    df = pd.read_sql_query("SELECT COUNT(*) AS total_foods FROM foods", conn)
    conn.close()
    return {"total_foods": int(df.iloc[0]["total_foods"])}

