import sqlite3

def load_foods_from_db(db_path="food_data.db"):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT id, ten_mon, mo_ta, ingredients, category, step_html
        FROM foods
        WHERE active = 1
    """)

    rows = cursor.fetchall()
    conn.close()

    foods = []
    for food_id, ten_mon, mo_ta, ingredients, category, step_html in rows:

        # Convert None to empty strings
        ten_mon = ten_mon or ""
        mo_ta = mo_ta or ""
        ingredients = ingredients or ""
        category = category or ""
        step_html = step_html or ""

        # Prepare text for embedding
        text = (
            f"Tên món: {ten_mon}. "
            f"Mô tả: {mo_ta}. "
            f"Nguyên liệu: {ingredients}. "
            f"Loại món: {category}. "
            f"Cách nấu: {step_html}"
        )

        foods.append({
            "id": food_id,
            "text": text
        })

    return foods
