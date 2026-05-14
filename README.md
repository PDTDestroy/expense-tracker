# ⚡ ExpenseTracker - Fullstack Financial Management System

Hệ thống quản lý chi tiêu cá nhân toàn diện, được xây dựng với kiến trúc hiện đại, tập trung vào hiệu năng và trải nghiệm người dùng tối giản (Dark Mode).

## 🛠 Công Nghệ Sử Dụng

### Frontend (Giao diện)
- **Framework:** Angular 21 (với Standalone Components & Signals)
- **Styling:** Tailwind CSS
- **State Management:** Angular Signals
- **Icons:** FontAwesome / Lucide Icons

### Backend (Máy chủ)
- **Framework:** .NET 9.0 Core API
- **ORM:** Entity Framework Core
- **Database:** PostgreSQL (UTF-8)
- **Logging:** Default .NET Logger

---

## 🚀 Hướng Dẫn Cài Đặt & Khởi Chạy

### 1. Chuẩn bị hệ thống
Đảm bảo máy tính của ngài đã cài đặt:
- [.NET SDK 9.0+](https://dotnet.microsoft.com/download)
- [Node.js (LTS)](https://nodejs.org/)
- [PostgreSQL](https://www.postgresql.org/)

### 2. Thiết lập Cơ sở dữ liệu
1. Khởi động PostgreSQL và tạo database mới:
   ```sql
   CREATE DATABASE "ExpenseTracker" ENCODING 'UTF8';
2. Cấu hình chuỗi kết nối tại: BE/ExpenseTracker.API/appsettings.json
3. Tại thư mục BE/ExpenseTracker.API, thực thi lệnh cập nhật cấu trúc bảng:
   ```
   dotnet ef database update
### 3. Khởi chạy Backend (API)
1. Di chuyển vào thư mục máy chủ:
    ```
   cd BE/ExpenseTracker.API
2. Khởi chạy:
    ```
   dotnet run
### 4. Khởi chạy Frontend (UI)
1. Mở Terminal mới và di chuyển vào thư mục giao diện:
    ```
   cd FE
2. Cài đặt thư viện:
    ```
   npm install
3. Khởi chạy ứng dụng:
    ```
   ng serve
📂 Cấu Trúc Thư Mục
````
ExpenseTracker/
├── BE/                  # Backend Solution (.NET Core)
│   └── ExpenseTracker.API/
│       ├── Controllers/ # Các điểm tiếp nhận API
│       ├── Models/      # Cấu trúc dữ liệu & EF Core
│       └── Migrations/  # Lịch sử thay đổi DB
├── FE/                  # Frontend Project (Angular)
│   ├── src/app/
│   │   ├── components/  # Giao diện người dùng
│   │   └── services/    # Luồng xử lý dữ liệu API
└── README.md            # Tài liệu hướng dẫn này