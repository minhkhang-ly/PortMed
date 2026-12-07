<div align="center">

# 💊 PortMed

### Hệ thống tra cứu thuốc và đặt giữ thuốc theo đơn cho chuỗi nhà thuốc tích hợp Chatbot AI

**Mã đề tài:** `QL03-W` — *Môn Quản Lý Dự Án Công Nghệ Thông Tin*

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://expressjs.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![AI RAG](https://img.shields.io/badge/AI_Chatbot-RAG_%26_Tool_Calling-0EA58A?style=for-the-badge&logo=openai&logoColor=white)](#2-danh-sách-tính-năng)

</div>

---

## 1. Giới thiệu tổng quan về PortMed

### 🎯 Bài toán thực tế
Trong quá trình mua thuốc tại các chuỗi nhà thuốc, khách hàng (đặc biệt là người mua thuốc kê đơn hoặc thuốc điều trị bệnh mạn tính) thường gặp nhiều bất tiện:
- Không biết chi nhánh nhà thuốc gần nhất hiện có còn đủ loại thuốc/hoạt chất trong đơn hay không, dẫn đến việc phải di chuyển qua nhiều cửa hàng.
- Phải chờ đợi lâu tại quầy trong lúc dược sĩ đọc đơn, kiểm tra tồn kho và soạn thuốc.
- Khó tra cứu nhanh các thông tin chính thống từ tờ hướng dẫn sử dụng (liều dùng, chống chỉ định, tác dụng phụ, bảo quản) theo ngôn ngữ dễ hiểu.

### 🏥 Mục tiêu áp dụng cho chuỗi nhà thuốc chuẩn GPP
**PortMed** được xây dựng nhằm số hóa trải nghiệm mua thuốc theo đơn và vận hành tồn kho cho chuỗi nhà thuốc đạt chuẩn **GPP (Good Pharmacy Practices)**:
- **Minh bạch tồn kho theo từng chi nhánh:** Giúp khách hàng tra cứu nhanh thuốc/hoạt chất và trạng thái còn hàng tại từng điểm bán.
- **Đặt giữ thuốc theo đơn an toàn, có kiểm soát dược sĩ:** Khách hàng gửi ảnh đơn thuốc trước; dược sĩ kiểm duyệt chuyên môn, xác nhận hoặc từ chối đơn và giữ tồn kho trước khi khách đến nhận trực tiếp.
- **Tích hợp Trợ lý Chatbot AI an toàn:** Tra cứu thông tin thuốc dựa trên **tờ hướng dẫn sử dụng (RAG)** và **luôn bắt buộc kèm khuyến cáo hỏi ý kiến dược sĩ/bác sĩ**, tuyệt đối không thay thế chỉ định y khoa.
- **Tối ưu quản trị chuỗi:** Cung cấp góc nhìn tập trung cho quản lý về tồn kho, cảnh báo sắp hết hàng và báo cáo đơn hàng theo chi nhánh.

---

## 2. Danh sách tính năng

### 🚀 Nhóm tính năng MVP (Bắt buộc)

| STT | Tính năng | Mô tả chính |
| :---: | :--- | :--- |
| 1 | **Tra cứu thuốc/hoạt chất & tồn kho chi nhánh** | Tìm kiếm theo tên thuốc thương mại hoặc hoạt chất, xem chi tiết thuốc và kiểm tra tồn kho tại từng chi nhánh PortMed. |
| 2 | **Tải ảnh đơn thuốc & Đặt giữ thuốc** | Khách hàng chụp/tải ảnh đơn thuốc của bác sĩ, chọn chi nhánh nhận hàng và gửi yêu cầu đặt giữ. |
| 3 | **Dashboard Dược sĩ duyệt đơn & giữ tồn kho** | Dược sĩ xem ảnh đơn thuốc, kiểm tra tính hợp lệ, xác nhận hoặc từ chối đơn kèm ghi chú và tự động giữ tồn kho tại chi nhánh. |
| 4 | **Thông báo nhận hàng & Báo cáo quản lý** | Gửi thông báo trạng thái đơn cho khách hàng; cung cấp dashboard báo cáo tồn kho và tình hình đơn đặt giữ theo từng chi nhánh cho Quản lý. |
| 5 | **Chatbot AI tra cứu tờ HDSD (RAG)** *(Bắt buộc)* | Hỏi đáp thông tin thuốc dựa trên dữ liệu tờ hướng dẫn sử dụng (RAG); **luôn bắt buộc hiển thị khuyến cáo hỏi ý kiến dược sĩ/bác sĩ** trong mọi phản hồi. |

### ⭐ Nhóm tính năng nâng cao (Mức Tốt)

| STT | Tính năng | Mô tả chính |
| :---: | :--- | :--- |
| 1 | **Tư vấn trực tuyến (Live Chat)** | Kênh trò chuyện trực tiếp giữa khách hàng và dược sĩ để giải đáp các tình huống cần tư vấn chuyên môn. |
| 2 | **Nhắc mua lại thuốc dùng dài ngày** | Hệ thống ghi nhận chu kỳ sử dụng thuốc mạn tính và tự động gửi thông báo nhắc khách hàng mua lại đúng hạn. |
| 3 | **Chatbot AI thao tác nghiệp vụ (Tool Calling)** | Cho phép Chatbot AI gọi trực tiếp các API nội bộ để kiểm tra tồn kho theo chi nhánh và hỗ trợ khởi tạo yêu cầu đặt giữ thuốc cho khách. |

---

## 3. Công nghệ sử dụng & Cấu trúc dự án

### 🛠️ Tech Stack

| Thành phần | Công nghệ / Thư viện |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React |
| **Backend** | Node.js, Express.js (MVC), MySQL2, CORS, Dotenv, Multer |
| **Database** | MySQL 8+ |
| **AI / Chatbot** | LLM API, RAG (Retrieval-Augmented Generation từ tờ HDSD thuốc), Tool Calling |
| **Quản lý & Tài liệu** | Git / GitHub, Jira, MS Project, Figma |

### 📁 Cấu trúc thư mục Monorepo

```text
PortMed/
├── frontend/                     # Ứng dụng Web App (React + Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/
│   │   │   ├── chatbot/          # ChatbotWidget nổi góc màn hình
│   │   │   └── layout/           # Header, Footer, Sidebar (Admin/Dược sĩ)
│   │   ├── layouts/              # MainLayout & DashboardLayout
│   │   ├── pages/                # HomePage (/), ReservationPage (/reservation),
│   │   │                         # PharmacistDashboardPage (/pharmacist), ManagerDashboardPage (/manager)
│   │   ├── services/             # Cấu hình Axios (api.js)
│   │   ├── App.jsx               # Cấu hình React Router
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── backend/                      # REST API Server (Node.js + Express + MySQL2)
│   ├── database/
│   │   └── schema.sql            # Khung CSDL MySQL (users, branches, medicines, branch_inventory, prescriptions, notifications)
│   ├── src/
│   │   ├── config/               # Cấu hình biến môi trường (env.js) & kết nối MySQL (db.js)
│   │   ├── controllers/          # Xử lý request/response (health, medicines, prescriptions, branches, chatbot)
│   │   ├── middlewares/          # Multer upload ảnh đơn thuốc & Error handler
│   │   ├── models/               # Lớp truy vấn CSDL
│   │   ├── routes/               # Định tuyến REST API (/api/health, /medicines, /prescriptions, /branches, /chatbot)
│   │   ├── services/
│   │   │   └── ai/               # Dịch vụ Chatbot AI (RAG & Tool Calling)
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── docs/                         # Kho lưu trữ tài liệu dự án & dữ liệu AI
│   ├── pm-documents/             # Bộ tài liệu Quản lý dự án D01–D27
│   ├── ba-uiux/                  # Đặc tả SRS, Test Case, link thiết kế Figma
│   └── drug-leaflets/            # Dữ liệu tờ hướng dẫn sử dụng thuốc cho RAG Chatbot AI
│
├── skills/                       # Bộ Skills quy trình làm việc dùng chung cho team & AI Agent
│   ├── portmed-gitflow/SKILL.md  # Skill quy trình Gitflow chuẩn của dự án PortMed
│   └── README.md                 # Hướng dẫn sử dụng Skills cho cả nhóm
│
├── .agents/skills.json           # Cấu hình tự động nạp thư mục skills/ cho Antigravity
├── .gitignore
└── README.md
```

---

## 4. Thành viên nhóm & Phân công vai trò

| Thành viên | Vai trò | Trách nhiệm chính | Nhánh làm việc |
| :--- | :--- | :--- | :--- |
| **Lý Minh Khang** | Fullstack Developer *(Tech Lead)* | Dựng sườn FE/BE, quản lý GitHub, phụ chính Frontend, hỗ trợ Backend, cấu hình domain/hosting & tự host server | `feat/khang-fullstack` |
| **Phạm Hoàng Mạnh Trí** | Frontend Developer & AI | Code giao diện Web App, kết nối API, tích hợp khung chat & code tích hợp Chatbot AI | `feat/tri-fe` |
| **Vũ Đức Trọng** | Backend Developer | Thiết kế CSDL, xây dựng toàn bộ REST API lõi (MVP), logic nhắc mua lại thuốc & API nội bộ cho Tool Calling | `feat/trong-be` |
| **Đỗ Huy An** | Project Manager (PM) & AI | Quản lý Jira/MS Project, bộ tài liệu D01–D27, đánh giá mua LLM/Cloud, phối hợp kịch bản & kiểm soát an toàn Chatbot AI | `docs/an-pm` |
| **Lê Phước Hoàng Lân** | Business Analyst (BA), UI/UX & AI | Đặc tả SRS, thiết kế Figma, bộ Test Case, chuẩn bị dữ liệu thuốc & tờ HDSD (RAG) cho Chatbot AI | `docs/lan-ba` |

> **🧪 Ghi chú về Kiểm thử (Tester):** Vai trò **Tester** do **cả 5 thành viên cùng đảm nhiệm** theo nguyên tắc **kiểm thử chéo (cross-testing)** sau mỗi tính năng hoàn thiện và **log bug trực tiếp lên Jira** để theo dõi xử lý.

---

## 5. Quy trình làm việc với Git (Gitflow Workflow)

Dự án áp dụng chuẩn **Gitflow Workflow** gồm 5 nhóm nhánh (`main / Master`, `develop`, `Feature`, `Release`, `Hotfix`) kết hợp gắn **Git Tag** (`v0.1`, `v0.2`, `v1.0`...) cho mỗi phiên bản phát hành trên `main`.

```mermaid
flowchart LR
    M1(["main (v0.1)"]) --> H1["hotfix/v0.2"]
    M1 --> M2(["main (v0.2)"])
    H1 --> M2
    M1 --> D1["develop"]
    H1 --> D2["develop"]
    D1 --> F1["feat/* (Feature)"]
    D1 --> D2
    F1 --> D3["develop"]
    D2 --> D3
    D3 --> R1["release/v1.0"]
    R1 --> M3(["main (v1.0)"])
    M2 --> M3
    R1 --> D4["develop"]
    D3 --> D4
```

### 🌿 Cấu trúc phân nhánh

| Nhánh | Loại (Gitflow) | Mục đích & Quy tắc merge |
| :--- | :---: | :--- |
| `main` *(Master)* | **Main** | Nhánh **Production / Deploy** chính thức, được đánh tag phiên bản (`v0.1`, `v0.2`, `v1.0`). **Không push trực tiếp**, chỉ nhận merge từ `release/*` hoặc `hotfix/*`. |
| `develop` | **Develop** | Nhánh **Tích hợp chung (Integration)** tách từ `main`. Nhận Pull Request từ các nhánh tính năng, và nhận ngược lại các bản vá từ `release/*` và `hotfix/*`. |
| `feat/khang-fullstack` | **Feature** | Nhánh phát triển của **Lý Minh Khang** (tách từ `develop`, PR về `develop`). |
| `feat/tri-fe` | **Feature** | Nhánh phát triển của **Phạm Hoàng Mạnh Trí** (tách từ `develop`, PR về `develop`). |
| `feat/trong-be` | **Feature** | Nhánh phát triển của **Vũ Đức Trọng** (tách từ `develop`, PR về `develop`). |
| `feat/ai-chatbot` | **Feature** | Nhánh làm việc **chung cho module AI** của **Trí, An, Lân** (tách từ `develop`, PR về `develop`). |
| `docs/an-pm` | **Feature / Docs** | Nhánh cập nhật tài liệu PM (D01–D27) của **Đỗ Huy An** (PR về `develop`). |
| `docs/lan-ba` | **Feature / Docs** | Nhánh cập nhật SRS, UI/UX, dữ liệu HDSD của **Lê Phước Hoàng Lân** (PR về `develop`). |
| `release/vX.Y` | **Release** | Nhánh tạm chuẩn bị phát hành (tách từ `develop` khi hoàn thiện Sprint/MVP). Kiểm thử & fix bug nhẹ xong → **merge vào CẢ `main` (gắn tag `vX.Y`) VÀ ngược về `develop`**. |
| `hotfix/vX.Y` | **Hotfix** | Nhánh tạm vá lỗi khẩn cấp trên Production (tách trực tiếp từ `main`). Sửa xong → **merge vào CẢ `main` (gắn tag mới) VÀ `develop`**. |

> **📌 Quy tắc Merge Pull Request:** Khi merge PR trên GitHub vào `develop` hoặc `main`, luôn chọn **`Create a merge commit`** (hoặc `git merge --no-ff`) để giữ rõ lịch sử phân nhánh trên biểu đồ GitHub Network đúng chuẩn Gitflow.

### 💻 Hướng dẫn thao tác Git cho thành viên

#### A. Làm việc hằng ngày trên nhánh tính năng (`Feature` → `develop`)

1. **Clone repository về máy:**
   ```bash
   git clone https://github.com/minhkhang-ly/PortMed.git
   cd PortMed
   ```

2. **Cập nhật `develop` mới nhất và chuyển sang nhánh của bạn:**
   ```bash
   git fetch origin
   git checkout develop
   git pull origin develop

   # Chuyển sang nhánh làm việc cá nhân (thay <ten-nhanh> bằng nhánh của bạn)
   git checkout <ten-nhanh>
   git merge develop
   ```

3. **Commit và push lên GitHub:**
   ```bash
   git status
   git add .
   git commit -m "feat: mô tả ngắn gọn nội dung vừa hoàn thành"
   git push origin <ten-nhanh>
   ```
   *(Quy ước tiền tố commit: `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`)*

4. **Tạo Pull Request (PR) vào `develop`:**
   - Truy cập GitHub → **Pull requests** → **New pull request**.
   - Chọn **base:** `develop` ← **compare:** `<ten-nhanh>`.
   - Gắn mã task Jira (nếu có), review xong chọn **Create a merge commit**.

#### B. Quy trình phát hành phiên bản (`Release` → `main` & `develop` + Tag) *(Tech Lead thực hiện)*

```bash
# 1. Tách nhánh release từ develop
git checkout develop && git pull origin develop
git checkout -b release/v1.0
git push -u origin release/v1.0

# 2. Sau khi kiểm thử ổn định & fix bug nhẹ trên release/v1.0:
# Merge vào main và gắn tag phiên bản
git checkout main && git pull origin main
git merge --no-ff release/v1.0 -m "chore(release): merge release/v1.0 into main"
git tag -a v1.0 -m "Release v1.0 - PortMed MVP"
git push origin main --tags

# 3. Merge ngược lại về develop để đồng bộ các bản sửa lỗi từ release
git checkout develop
git merge --no-ff release/v1.0 -m "chore(release): sync release/v1.0 back to develop"
git push origin develop
```

#### C. Quy trình vá lỗi khẩn cấp (`Hotfix` → `main` & `develop` + Tag) *(Tech Lead thực hiện)*

```bash
# 1. Tách nhánh hotfix từ main
git checkout main && git pull origin main
git checkout -b hotfix/v0.2

# 2. Sau khi sửa lỗi và commit trên hotfix/v0.2:
# Merge vào main và nâng tag phiên bản
git checkout main
git merge --no-ff hotfix/v0.2 -m "fix(hotfix): merge hotfix/v0.2 into main"
git tag -a v0.2 -m "Hotfix v0.2"
git push origin main --tags

# 3. Merge hotfix vào develop để không bị mất bản vá
git checkout develop && git pull origin develop
git merge --no-ff hotfix/v0.2 -m "fix(hotfix): sync hotfix/v0.2 into develop"
git push origin develop
```

---

## 6. Hướng dẫn cài đặt & chạy dự án ở Local

### 📋 Yêu cầu môi trường
- **Node.js** `>= 20` cho backend và **npm**
- **MySQL** `>= 8.0.29` (bắt buộc cho API nghiệp vụ)

### ⚙️ Bước 1: Cấu hình và chạy Backend

```bash
cd backend

# Cài đặt thư viện
npm install

# Tạo file biến môi trường từ file mẫu
cp .env.example .env
# (Trên Windows PowerShell: Copy-Item .env.example .env)
```

Mở `backend/.env` và cấu hình MySQL. Xem [hướng dẫn backend](./backend/README.md) để cấu hình JWT, Cloudinary, email và tài khoản nhân viên. Hợp đồng API có trong [OpenAPI](./backend/openapi.yaml).

*(Tùy chọn khởi tạo CSDL MySQL)*: Chạy file SQL mẫu tại `backend/database/schema.sql` trong MySQL Workbench hoặc CLI:
```bash
mysql -u root -p < database/schema.sql
```

Khởi động server Backend:
```bash
npm run dev
```
- Server mặc định chạy tại: `http://localhost:5000`
- Kiểm tra kết nối API: mở trình duyệt hoặc gọi `GET http://localhost:5000/api/health`

### 🎨 Bước 2: Cấu hình và chạy Frontend

Mở một terminal mới tại thư mục gốc `PortMed/`:

```bash
cd frontend

# Cài đặt thư viện
npm install

# Tạo file biến môi trường từ file mẫu
cp .env.example .env
# (Trên Windows PowerShell: Copy-Item .env.example .env)
```

Đảm bảo `VITE_API_URL=http://localhost:5000/api` trong `frontend/.env`, sau đó khởi động Frontend:
```bash
npm run dev
```
- Ứng dụng chạy tại: `http://localhost:5173`
- Các tuyến trang dựng sẵn:
  - `/` — Trang chủ & Tra cứu thuốc/hoạt chất
  - `/reservation` — Tải ảnh đơn thuốc & Đặt giữ thuốc
  - `/pharmacist` — Dashboard Dược sĩ duyệt đơn
  - `/manager` — Dashboard Quản lý tồn kho & Báo cáo

---

<div align="center">
  <sub>Phát triển bởi nhóm <strong>PortMed (QL03-W)</strong> — Môn Quản Lý Dự Án CNTT</sub>
</div>
