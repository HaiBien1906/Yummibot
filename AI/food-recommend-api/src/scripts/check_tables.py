import sqlite3

conn = sqlite3.connect("food_data.db")
cursor = conn.cursor()

cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
tables = cursor.fetchall()

print("Các bảng trong database:")
for t in tables:
    print("-", t[0])

conn.close()
