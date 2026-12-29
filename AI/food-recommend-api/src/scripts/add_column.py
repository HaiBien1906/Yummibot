from sqlalchemy import create_engine, text

engine = create_engine("sqlite:///food_data.db")

with engine.connect() as conn:
    conn.execute(text("ALTER TABLE foods ADD COLUMN active BOOLEAN NOT NULL DEFAULT 1"))
    conn.commit()

print("Đã thêm cột 'active' vào bảng foods!")
