from fastapi import HTTPException
import pandas as pd
from sentence_transformers import SentenceTransformer, util
import torch
import re
import sqlite3
import os
from pathlib import Path
import sys


from src.utils.ingredient_standardizer import (
    standardize_ingredients_string, 
    normalize_query,
    IngredientStandardizer
)
class Recommender:
    def __init__(self):
        self.df = self._load_and_preprocess_data()
        self.df = self.df.dropna(subset=["ingredients", "ten_mon"])
        
        # Nếu cột views không phải số, chuyển sang int
        self.df["views"] = pd.to_numeric(self.df["views"], errors="coerce").fillna(0)
        
        # Chuẩn hóa views về [0,1] để dễ kết hợp với score
        max_views = self.df["views"].max()
        self.df["views_norm"] = self.df["views"] / max_views if max_views > 0 else 0
        
        #SỬ DỤNG MODULE CHUẨN HÓA ĐÃ TÁCH RIÊNG
        print("Đang chuẩn hóa nguyên liệu...")
        self.df["ingredients_standardized"] = self.df["ingredients"].apply(
            lambda x: standardize_ingredients_string(x) if pd.notna(x) else ""
        )
        
        # Tạo câu mô tả giàu ngữ nghĩa (bổ sung id, category_id, link)
        self.df["enhanced_description"] = self._create_enhanced_descriptions()
        
        self.model = SentenceTransformer("keepitreal/vietnamese-sbert")
        self.corpus_embeddings = self.load_embeddings()

    def _load_and_preprocess_data(self) -> pd.DataFrame:
        """Load data trực tiếp từ SQLite thay vì CSV"""
        db_path = "food_data.db"   # đổi nếu database nằm chỗ khác

        if not os.path.exists(db_path):
            raise FileNotFoundError("Không tìm thấy database SQLite!")

        conn = sqlite3.connect(db_path)

        query = """
            SELECT 
                id, link, ingredients, ten_mon, anh, mo_ta, 
                ready_html, step_html, category, views, category_id, active
            FROM foods
            WHERE active = 1
        """

        df = pd.read_sql_query(query, conn)
        conn.close()

        return df

    def _create_enhanced_descriptions(self):
        """Tạo câu mô tả giàu ngữ nghĩa (kết hợp nhiều cột mới)"""
        enhanced_descriptions = []
        for _, row in self.df.iterrows():
            ingredients = row.get('ingredients_standardized', row.get('ingredients', ''))
            # include id, link, category_id to help embeddings capture structure
            description = (
                f"id:{row.get('id','')} | "
                f"{row.get('ten_mon','')} | "
                f"{ingredients} | "
                f"category:{row.get('category','')} | "
                f"category_id:{row.get('category_id','')} | "
                f"{row.get('mo_ta','')}"
            )
            enhanced_descriptions.append(description)
        return enhanced_descriptions

    def load_embeddings(self, path: str = "enhanced_food_embeddings.pt"):
        try:
            embeddings = torch.load(path)
            print(f"Đã tải embeddings từ {path}")
            return embeddings
        except FileNotFoundError:
            print("Không tìm thấy file embeddings, sẽ tạo mới...")
            return self.retrain_embeddings(force=True, save_path=path)

    def retrain_embeddings(self, force: bool = False, save_path: str = "enhanced_food_embeddings.pt"):
        """
        Huấn luyện / ghi đè embeddings từ dataframe hiện tại.
        Gọi với force=True để ép tạo lại.
        """
        save_file = Path(save_path)
        if save_file.exists() and not force:
            print(f"File embeddings {save_path} đã tồn tại, bỏ qua (set force=True để tạo lại).")
            return torch.load(save_path)

        print("Bắt đầu huấn luyện embeddings mới...")
        corpus = self.df["enhanced_description"].fillna("").tolist()
        device = "cuda" if torch.cuda.is_available() else "cpu"
        # ensure model on correct device
        try:
            self.model.to(device)
        except Exception:
            pass
        embeddings = self.model.encode(
            corpus,
            convert_to_tensor=True,
            show_progress_bar=True,
            device=device,
            normalize_embeddings=True
        )
        torch.save(embeddings, save_path)
        self.corpus_embeddings = embeddings
        print(f"Hoàn tất huấn luyện embeddings, lưu tại {save_path}")
        return embeddings

    def keyword_overlap(self, query: str, text: str) -> float:
        query_tokens = set(re.findall(r"\w+", query.lower()))
        text_tokens = set(re.findall(r"\w+", text.lower()))
        if not query_tokens:
            return 0.0
        
        # Tính Jaccard similarity thay vì chỉ overlap đơn giản
        intersection = len(query_tokens & text_tokens)
        union = len(query_tokens | text_tokens)
        return intersection / union if union > 0 else 0.0

    def recommend_food(self, query: str, top_k: int = 5, alpha: float = 0.7, beta: float = 0.1):
        """
        alpha: trọng số giữa similarity và keyword overlap
        beta: trọng số của views (ưu tiên món được xem nhiều)
        """
        # ✅ SỬ DỤNG HÀM CHUẨN HÓA QUERY ĐÃ TÁCH RIÊNG
        processed_query = normalize_query(query)
        
        query_embedding = self.model.encode(processed_query, convert_to_tensor=True)
        cos_scores = util.cos_sim(query_embedding, self.corpus_embeddings)[0]
        top_results = torch.topk(cos_scores, k=top_k * 5)

        results = []
        for score, idx in zip(top_results[0], top_results[1]):
            row = self.df.iloc[idx.item()]
            # Sử dụng enhanced_description thay vì text đơn giản
            text = row["enhanced_description"]
            kw_score = self.keyword_overlap(processed_query, text)

            # Tính điểm tổng hợp có thêm ảnh hưởng của views
            base_score = alpha * float(score) + (1 - alpha) * kw_score
            final_score = base_score * (1 - beta) + beta * row["views_norm"]

            results.append({
                "id": int(row.get("id", 0)) if pd.notna(row.get("id", 0)) else 0,
                "ten_mon": row.get("ten_mon", ""),
                # ✅ TRẢ VỀ NGUYÊN LIỆU ĐÃ CHUẨN HÓA
                "ingredients": row.get("ingredients_standardized", row.get("ingredients", "")),
                "link": row.get("link", ""),
                "anh": row.get("anh", ""),
                "mo_ta": row.get("mo_ta", ""),
                "ready_html": row.get("ready_html", ""),
                "step_html": row.get("step_html", ""),
                "category": row.get("category", ""),
                "views": int(row.get("views", 0)),
                "similarity": float(score),
                "keyword_score": kw_score,
                "views_norm": float(row["views_norm"]),
                "final_score": float(final_score)
            })

        # Sắp xếp theo điểm tổng hợp
        results = sorted(results, key=lambda x: x["final_score"], reverse=True)[:top_k]
        return results


# Hàm tiện ích gọi từ API
recommender = Recommender()

def recommend_food(query, top_k=5, alpha=0.7, beta=0.1):
    return recommender.recommend_food(query, top_k, alpha, beta)