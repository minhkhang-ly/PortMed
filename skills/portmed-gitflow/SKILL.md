---
name: portmed-gitflow
description: >-
  Quy trình Gitflow chuẩn cho dự án PortMed (QL03-W). Kích hoạt skill này khi
  người dùng yêu cầu lấy code mới về code tiếp, đồng bộ nhánh, commit, đẩy code
  lên GitHub, hướng dẫn thành viên tạo Pull Request vào develop, phát hành phiên
  bản mới qua nhánh release/vX.Y + gắn tag, hoặc vá lỗi khẩn cấp qua nhánh
  hotfix/vX.Y.
---

# PortMed Gitflow Workflow (`portmed-gitflow`)

Skill chuẩn hóa toàn bộ quy trình làm việc với Git/GitHub cho dự án **PortMed (QL03-W)** theo mô hình **Gitflow 5 nhánh** (`main`, `develop`, `Feature`, `Release`, `Hotfix`) kết hợp đánh **Git Tag** (`v0.1`, `v0.2`, `v1.0`...).

---

## 👥 Hướng dẫn sử dụng Skill này cho cả Team

### Cách 1: Gọi tự động trong Antigravity (khuyên dùng)
Repository đã cấu hình sẵn `.agents/skills.json` trỏ vào thư mục `skills/`. Ngay khi thành viên clone dự án về và mở trong **Antigravity**, skill `portmed-gitflow` sẽ tự động được kích hoạt.

Chỉ cần nhắn lệnh tự nhiên với AI Agent:
- **Lấy code mới trước khi code:** *"Dùng skill `portmed-gitflow` đồng bộ code mới nhất từ `develop` về nhánh `<ten-nhanh-cua-ban>` để tôi code tiếp."*
- **Commit & đẩy code:** *"Dùng skill `portmed-gitflow` kiểm tra thay đổi, commit và đẩy code lên nhánh `<ten-nhanh-cua-ban>`."*
- **Tạo Pull Request:** *"Hướng dẫn tôi tạo PR từ `<ten-nhanh-cua-ban>` vào `develop` đúng chuẩn Gitflow."*
- **Chốt Sprint / Release (Tech Lead):** *"Chạy quy trình release `v1.0` theo skill `portmed-gitflow`."*
- **Vá lỗi gấp (Tech Lead):** *"Chạy quy trình hotfix `v0.2` theo skill `portmed-gitflow`."*

### Cách 2: Dùng với AI IDE / Công cụ khác hoặc đọc trực tiếp
- Nếu thành viên dùng Cursor, Copilot Chat, Windsurf, Claude Code..., chỉ cần tag file `@skills/portmed-gitflow/SKILL.md` kèm yêu cầu thao tác Git.
- Hoặc mở trực tiếp file này để copy các lệnh Git chuẩn bên dưới chạy trong terminal.

### Bảng phân nhánh của nhóm PortMed

| Thành viên | Vai trò | Nhánh làm việc |
| :--- | :--- | :--- |
| **Lý Minh Khang** | Fullstack Developer (Tech Lead) | `feat/khang-fullstack` |
| **Phạm Hoàng Mạnh Trí** | Frontend Developer & AI | `feat/tri-fe` |
| **Vũ Đức Trọng** | Backend Developer | `feat/trong-be` |
| **Đỗ Huy An** | Project Manager (PM) & AI | `docs/an-pm` |
| **Lê Phước Hoàng Lân** | BA, UI/UX & AI | `docs/lan-ba` |
| **Nhóm AI (Trí, An, Lân)** | Phối hợp module Chatbot AI | `feat/ai-chatbot` |

---

## ⚠️ 4 Nguyên tắc vàng cả nhóm cần nhớ *(Agent bắt buộc kiểm tra trước khi chạy lệnh)*

1. **Không bao giờ code hay push trực tiếp lên `main` và `develop`** — chỉ làm việc trên nhánh `feat/*` hoặc `docs/*` rồi tạo Pull Request vào `develop`.
2. **Không commit file `.env` hay `node_modules`** *(đã có `.gitignore` chặn sẵn, nhưng luôn nhìn `git status` trước khi `git add .`)*.
3. **Riêng nhánh chung `feat/ai-chatbot` (Trí, An, Lân):** Luôn chạy `git pull origin feat/ai-chatbot` **trước khi code** và **trước khi push** để không ghi đè công việc của nhau.
4. **Luôn merge PR bằng `Create a merge commit`** (hoặc `git merge --no-ff`) và **nhớ gắn tag** (`v0.2`, `v1.0`...) trên `main` sau mỗi lần `hotfix` hoặc `release` để giảng viên chấm đạt điểm tối đa phần Gitflow.

---

## 1️⃣ Lần đầu tiên lấy dự án về máy *(Trí, Trọng, An, Lân làm 1 lần duy nhất)*

*(Máy của Khang đã có sẵn repo nên bỏ qua bước 1, bắt đầu từ bước 2.)*

```bash
git clone https://github.com/minhkhang-ly/PortMed.git
cd PortMed

# Chuyển sang nhánh của mình (ví dụ Trí dùng feat/tri-fe, Trọng dùng feat/trong-be...)
git checkout <ten-nhanh-cua-ban>
```

---

## 2️⃣ Trước khi bắt đầu code mỗi ngày *(Lấy code mới nhất về code tiếp)*

**Mục đích:** Kéo toàn bộ code mà các thành viên khác vừa merge vào `develop` về nhánh của mình để tránh conflict về sau.

```bash
# Bước 1: Cập nhật nhánh develop mới nhất từ GitHub
git checkout develop
git pull origin develop

# Bước 2: Quay về nhánh làm việc của bạn
git checkout <ten-nhanh-cua-ban>

# Bước 3: Kéo code mới từ develop vào nhánh của bạn
git merge develop
```

> *(Nếu dùng 2 máy khác nhau hoặc làm chung nhánh `feat/ai-chatbot`, chạy thêm `git pull origin <ten-nhanh-cua-ban>` trước khi code.)*

---

## 3️⃣ Trong lúc code & Đẩy code lên GitHub

Mỗi khi làm xong một phần nhỏ (1 màn hình, 1 API, 1 tài liệu...), kiểm tra chắc chắn đang đứng đúng nhánh `feat/*` hoặc `docs/*` (KHÔNG ở `main` hay `develop`), sau đó commit gọn và push lên nhánh của mình:

```bash
# Kiểm tra nhánh hiện tại và những file mình vừa sửa
git branch --show-current
git status

# Đưa file vào staging & commit (đặt tên commit rõ ràng)
git add .
git commit -m "feat: xây dựng API tìm kiếm thuốc theo hoạt chất"

# Đẩy code lên nhánh của mình trên GitHub
git push origin <ten-nhanh-cua-ban>
```

**Quy ước tiền tố commit:**
- `feat:` — tính năng mới
- `fix:` — sửa lỗi
- `docs:` — tài liệu D01–D27, SRS, README...
- `refactor:` — tối ưu code
- `chore:` — cấu hình, thư viện, phát hành

---

## 4️⃣ Đưa code vào nhánh chung `develop` *(Tạo Pull Request)*

Khi tính năng đã chạy ổn ở local:

1. Lên GitHub → tab **Pull requests** → bấm **New pull request**.
2. Chọn đúng chiều mũi tên: **`base: develop`** ← **`compare: <ten-nhanh-cua-ban>`**.
3. Ghi rõ đã làm gì (kèm mã task Jira nếu có) → bấm **Create pull request**.
4. Nhờ **Tech Lead (Khang)** hoặc 1 thành viên khác review.
5. Khi bấm Merge, **bắt buộc chọn `Create a merge commit`** *(không chọn Squash hay Rebase)* để biểu đồ GitHub hiện rõ đường rẽ nhánh đúng ảnh Gitflow.

> **Mẹo để nhánh Feature giống hệt ảnh Gitflow:** Sau khi PR đã merge vào `develop`, nếu muốn bắt đầu một tính năng lớn tiếp theo, lặp lại **Bước 2** (kéo `develop` mới nhất về nhánh của mình) rồi code tiếp — hoặc tách hẳn nhánh theo tên tính năng như `feat/search-medicine` từ `develop`.

---

## 5️⃣ Quy trình riêng của Tech Lead (Khang) khi chốt bàn giao hoặc sửa lỗi gấp

### 🚀 A. Khi kết thúc Sprint / Hoàn thiện MVP → Phát hành lên `main` (qua nhánh `release`)

**Tuyệt đối không merge thẳng `develop` vào `main`**, mà đi qua `release/v1.0`:

```bash
# 1. Tách nhánh release từ develop
git checkout develop
git pull origin develop
git checkout -b release/v1.0
git push -u origin release/v1.0

# 2. Cả nhóm test trên release/v1.0, chỉ fix bug nhẹ (không thêm tính năng mới)

# 3. Khi ổn định: Merge release/v1.0 vào main + gắn tag v1.0
git checkout main
git pull origin main
git merge --no-ff release/v1.0 -m "chore(release): release v1.0 PortMed MVP"
git tag -a v1.0 -m "Release v1.0 - PortMed MVP"
git push origin main --tags

# 4. Merge ngược release/v1.0 về develop (để develop có các bản fix bug trong lúc test release)
git checkout develop
git merge --no-ff release/v1.0 -m "chore(release): sync release/v1.0 back to develop"
git push origin develop
```

### 🚑 B. Khi bản trên `main` bị lỗi cần vá gấp → Dùng nhánh `hotfix`

```bash
# 1. Tách trực tiếp từ main
git checkout main
git pull origin main
git checkout -b hotfix/v0.2

# 2. Sửa lỗi, commit trên hotfix/v0.2, sau đó merge vào CẢ main VÀ develop
git checkout main
git merge --no-ff hotfix/v0.2 -m "fix(hotfix): sửa lỗi khẩn cấp v0.2"
git tag -a v0.2 -m "Hotfix v0.2"
git push origin main --tags

git checkout develop
git pull origin develop
git merge --no-ff hotfix/v0.2 -m "fix(hotfix): sync hotfix/v0.2 into develop"
git push origin develop
```

---

## ✅ Bước xác minh sau khi chạy lệnh

Sau mỗi thao tác đồng bộ, push, release hoặc hotfix, luôn chạy lệnh kiểm tra trạng thái và đồ thị nhánh:

```bash
git status
git log --oneline --decorate --graph -n 10
```
