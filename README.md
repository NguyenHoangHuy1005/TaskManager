# Task Manager

Dự án Ứng dụng Quản lý Công việc hỗ trợ quản lý công việc.

## 🛠 Yêu cầu hệ thống
- **Node.js** (v18+)
- **MongoDB** (đang chạy ở máy tính local qua port `27017`)

## 🚀 Hướng dẫn Cài đặt & Khởi chạy

### 1. Clone dự án
Mở Terminal và chạy lệnh:
```bash
git clone https://github.com/NguyenHoangHuy1005/TaskManager.git
cd TaskManager
```

### 2. Khởi chạy Backend (Cửa sổ Terminal 1)
```bash
cd backend
npm install
copy .env.example .env
npm run dev
```
*(Backend sẽ báo thành công và chạy ở `http://localhost:5000`)*

### 3. Khởi chạy Frontend (Cửa sổ Terminal 2)
Mở một cửa sổ Terminal mới (ngang hàng thư mục TaskManager gốc):
```bash
cd frontend
npm install
npm run dev
```
*(Frontend sẽ khởi động và chạy ở `http://localhost:5173`)*

## 💡 Sử dụng
Sau khi chạy thành công 2 bước trên, Thầy/Cô mở trình duyệt và truy cập: **[http://localhost:5173](http://localhost:5173)**. 
