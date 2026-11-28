# 🧠 PortMed Team Skills

Thư mục `skills/` chứa các bộ quy trình chuẩn (**Skills**) dùng chung cho cả 5 thành viên nhóm **PortMed (QL03-W)**, giúp AI Agent và thành viên thao tác thống nhất, nhanh gọn và đúng chuẩn đồ án.

## Danh sách Skill hiện có

| Skill | File hướng dẫn | Khi nào sử dụng |
| :--- | :--- | :--- |
| **`portmed-gitflow`** | [portmed-gitflow/SKILL.md](./portmed-gitflow/SKILL.md) | Lấy code mới từ `develop`, đồng bộ nhánh cá nhân/nhánh AI, commit & push, tạo Pull Request vào `develop`, phát hành `release/vX.Y` + gắn tag, hoặc vá lỗi khẩn cấp `hotfix/vX.Y`. |

## Cách sử dụng cho thành viên trong nhóm

1. **Dùng với Antigravity (tự động nhận diện):**
   - File `.agents/skills.json` ở thư mục gốc đã đăng ký sẵn thư mục `skills/`.
   - Chỉ cần mở repo `PortMed` trong Antigravity và nhắn trực tiếp, ví dụ:
     - *"Dùng skill `portmed-gitflow` kéo code mới nhất về nhánh `feat/tri-fe`"*
     - *"Dùng skill `portmed-gitflow` commit và đẩy code lên nhánh `feat/trong-be`"*
     - *"Chạy quy trình release `v1.0` theo skill `portmed-gitflow`"*
2. **Dùng với các AI IDE khác (Cursor, Copilot, Windsurf, Claude Code...):**
   - Đính kèm hoặc tham chiếu file `@skills/portmed-gitflow/SKILL.md` trong khung chat cùng yêu cầu của bạn.
3. **Dùng thủ công (không qua AI):**
   - Mở trực tiếp [portmed-gitflow/SKILL.md](./portmed-gitflow/SKILL.md) và copy từng bước lệnh Git tương ứng.

## Cách thêm Skill mới cho nhóm

1. Tạo thư mục `skills/<ten-skill>/SKILL.md` (có phần YAML frontmatter `name` và `description`).
2. Cập nhật thêm 1 dòng vào bảng danh sách ở file `skills/README.md` này.
3. Commit trên nhánh cá nhân và tạo Pull Request vào `develop`.
