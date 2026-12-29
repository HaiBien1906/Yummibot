import sqlite3
import pandas as pd

def load_foods_from_db(db_path="food_data.db"):
    conn = sqlite3.connect(db_path)
    
    query = """
    SELECT 
        id, 
        ten_mon, 
        ingredients, 
        link, 
        anh, 
        mo_ta, 
        ready_html, 
        step_html,
        category,
        views,
        category_id,
        active
    FROM foods
    WHERE active = 1
    """
    
    df = pd.read_sql_query(query, conn)
    conn.close()
    
    return df