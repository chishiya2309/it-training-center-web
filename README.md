# Hệ thống Trung tâm Đào tạo Tin học (Node.js/Express + MongoDB Atlas + React)

Ứng dụng quản lý và tra cứu thông tin trung tâm đào tạo tin học, danh sách khóa học, tìm kiếm, xem chi tiết và quản trị thêm/sửa/xóa khóa học lưu trữ trên **MongoDB Atlas**.

## Cấu trúc dự án

- `backend/` — REST API viết bằng Node.js + Express + Mongoose (MongoDB Atlas), tự động seed dữ liệu mẫu khi database trống, kèm bộ test tự động.
- `frontend/` — Giao diện React + Vite dành cho học viên (tìm kiếm debounce, lọc lớp đang mở, so sánh tối đa 3 khóa học, lưu yêu thích, chia sẻ link `?course=<id>`, liên hệ tư vấn 1 chạm) + **Chế độ Quản trị** (Thêm / Sửa / Xóa khóa học trực tiếp vào MongoDB).
- `postman/` — File `IT_Training_Center_API.postman_collection.json` để kiểm thử nhanh trên Postman.
- `render.yaml` — Cấu hình triển khai lên Render.

---

## 1. Cấu hình MongoDB Atlas (Miễn phí)

1. Đăng ký/đăng nhập [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) -> tạo 1 Cluster miễn phí (**M0 Free**).
2. Vào **Database Access** -> tạo user + password (quyền Read and write to any database).
3. Vào **Network Access** -> bấm **Add IP Address** -> chọn **Allow Access from Anywhere (`0.0.0.0/0`)** (bắt buộc để Render kết nối được).
4. Vào **Database** -> bấm **Connect** -> **Drivers** -> copy chuỗi kết nối (`mongodb+srv://...`).
5. Tạo file `backend/.env` từ `backend/.env.example`:

```env
PORT=5000
NODE_ENV=development
CORS_ORIGIN=*
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/it_training_center?retryWrites=true&w=majority
```

> Khi khởi chạy server lần đầu, nếu database trống, hệ thống sẽ **tự động seed** 1 bản ghi trung tâm và 9 khóa học mẫu vào MongoDB. Bạn cũng có thể reset lại dữ liệu mẫu bất cứ lúc nào bằng lệnh `cd backend && npm run seed`.

---

## 2. Chạy dự án trên máy local

### Khởi chạy Backend (Port 5000)

```bash
cd backend
npm install
npm start
```

Chạy kiểm thử tự động Backend (sử dụng MongoDB in-memory cho test, không ảnh hưởng dữ liệu thật):

```bash
cd backend
npm test
```

### Khởi chạy Frontend (Port 5173)

```bash
cd frontend
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:5173`. Bấm nút **Quản trị** ở thanh điều hướng trên cùng để thêm/sửa/xóa khóa học.

---

## 3. Danh sách API Backend

| Chức năng | Method & Endpoint | Mô tả |
| :--- | :--- | :--- |
| Kiểm tra Server & DB | `GET /health` | Trả trạng thái hoạt động, trạng thái kết nối MongoDB, timestamp và uptime |
| Thông tin trung tâm | `GET /api/center` | Trả về tên, địa chỉ, số điện thoại, email, giờ làm việc từ MongoDB |
| Danh sách khóa học | `GET /api/courses` | Trả toàn bộ khóa học. Hỗ trợ `?status=true\|false`, `?openOnly=true`, `?sort=...` |
| Chi tiết khóa học | `GET /api/courses/:id` | Trả chi tiết khóa học theo mã `id` số nguyên dương (`400` nếu sai định dạng, `404` nếu không thấy) |
| Tìm kiếm khóa học | `GET /api/courses/search?name=React` | Tìm theo tên không phân biệt hoa/thường, không dấu tiếng Việt và ký tự đặc biệt (`C++`, `Node.js`) |
| Thêm khóa học | `POST /api/courses` | Tạo khóa học mới trong MongoDB với `id` tự động tăng (`201 Created`) |
| Cập nhật khóa học | `PUT /api/courses/:id` | Cập nhật thông tin khóa học theo `id` |
| Xóa khóa học | `DELETE /api/courses/:id` | Xóa khóa học khỏi MongoDB theo `id` |

---

## 4. Triển khai lên GitHub & Render

### Bước 1: Đẩy mã nguồn lên GitHub

*(File `.env` đã có trong `.gitignore` nên mật khẩu MongoDB sẽ không bao giờ bị lộ lên GitHub.)*

```bash
git init
git add .
git commit -m "Build IT Training Center with Node.js, Express, MongoDB Atlas and React"
git branch -M main
git remote add origin https://github.com/<tai-khoan-cua-ban>/<ten-repo>.git
git push -u origin main
```

### Bước 2: Triển khai Backend lên Render

1. Đăng nhập [Render](https://render.com) -> **New +** -> **Web Service** -> chọn repo GitHub.
2. Cấu hình:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/health`
3. Trong mục **Environment Variables**, thêm:
   - `MONGODB_URI` = chuỗi kết nối MongoDB Atlas của bạn
   - `CORS_ORIGIN` = `*`
4. Nhấn **Create Web Service**.

### Bước 3: Triển khai Frontend lên Render Static Site

1. Trên Render -> **New +** -> **Static Site** -> chọn cùng repo GitHub.
2. Cấu hình:
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
3. Thêm biến môi trường:
   - `VITE_API_BASE_URL` = URL Backend Render vừa tạo ở Bước 2.
