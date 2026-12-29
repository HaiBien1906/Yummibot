import sqlite3
import re
from pathlib import Path

class SQLiteRecommender:
    def __init__(self, db_path=None):
        # Định vị file database chính xác ở root dự án
        project_root = Path(__file__).resolve().parents[2]
        self.db_path = project_root / "food_data.db"

        print("📌 SQLite DB path:", self.db_path)

    def extract_keywords(self, text: str):
        # Chỉ lấy chữ cái và chữ số (bỏ dấu câu)
        text = text.lower()

        # Danh sách từ khóa quan trọng (tuỳ bạn mở rộng)
        keywords = re.findall(r"[a-zA-ZÀ-Ỹà-ỹ0-9]+", text)

        # Loại bỏ các từ vô nghĩa
        stopwords = {"tôi", "đang", "có", "nguyên", "liệu", "gồm", "và", "thì", "là", "với", "gì", "nấu"}
        keywords = [w for w in keywords if w not in stopwords]

        return keywords

    def search(self, user_message: str):
        conn = sqlite3.connect(self.db_path)
        cur = conn.cursor()

        keywords = self.extract_keywords(user_message)

        if not keywords:
            return []

        # Xây câu WHERE động
        conditions = " OR ".join(["LOWER(ingredients) LIKE LOWER(?)" for _ in keywords])
        query = f"""
            SELECT id, ten_mon, ingredients, mo_ta, link, anh
            FROM foods
            WHERE {conditions}
        """

        params = [f"%{kw}%" for kw in keywords]

        cur.execute(query, params)
        rows = cur.fetchall()
        conn.close()

        return [
            {
                "id": r[0],
                "ten_mon": r[1],
                "ingredients": r[2],
                "mo_ta": r[3],
                "link": r[4],
                "anh": r[5],
            }
            for r in rows
        ]