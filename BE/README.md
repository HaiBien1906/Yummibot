# Food_API

## Cấu trúc

```
foodAPI/
  core/
    submodels/
    app/
      ...
  foodAPI/
    asgi.py
    settings.py
    urls.py
    wsgi.py
  manage.py
  .env
  requirements.txt
  manage.py
  README.md
```

# Food API

# Cách chạy API BACK-END

## Tạo máy ảo

```
python -m venv venv
```

## Khởi chạy máy ảo

```
.\venv\Scripts\activate
```

## Cài thư viện

```
pip install -r requirements.txt
```

## Tạo file với tên .env trong thư mục foodAPI

```
# nhập thông tin khóa
#chatgpt
OPENAI_API_KEY= <key chatGPT>

#gemini
GOOGLE_API_KEY= <key google>

#database
DB_ENGINE='django.db.backends.postgresql'
DB_NAME= 'database_name'
DB_USER= <username>
DB_PASSWORD= <mật khẩu của postgresql>
DB_HOST= localhost
DB_PORT= <Port>

```

## Di chuyển đến folder foodAPI

```
cd foodAPI
```

## Cập nhật thông tin vào PostgreSQL

### Phải chạy lại lệnh này mỗi khi có thay đổi trong file model

```
python manage.py makemigrations
```

```
python manage.py migrate
```

## Khởi chạy server

### Nếu chạy trên một máy

```
python manage.py runserver
```

### Nếu chạy ở trên nhiều máy cùng sử dụng trên một mạng

```
python manage.py runserver 0.0.0.0:8000
```

## Tạo tài khoản Super Admin

```
python manage.py createsuperuser
```

- Hãy nhập tên username, password, email
- Khi chạy server gõ trên url địa chỉ sau:

```
http://127.0.0.1:8000/admin/login/
```

- Nhập tài khoản bạn tạo vào form login sẽ chuyển hướng đến trang quản trị của django
