# Bộ Test Case Đợt 1 — Hệ thống PortMed (QL03-W)

> **Mã công việc:** WBS 5.1.1 (Đợt 1 trong tổng bộ `>= 50` Test Cases toàn hệ thống)
> **Người thực hiện:** Lê Phước Hoàng Lân (BA, UI/UX & AI) — Nhánh `docs/lan-ba`
> **Phạm vi kiểm thử đợt 1:**
> 1. Module **Đăng nhập & Phân quyền** (`CUSTOMER`, `PHARMACIST`, `MANAGER`, `ADMIN`)
> 2. Module **Tra cứu thuốc/hoạt chất & Tồn kho chi nhánh**
> 3. Module **Đặt giữ thuốc (Tải ảnh đơn thuốc)**
>
> **Quy ước kiểm thử chéo (Cross-Testing):** Áp dụng theo quy trình QL03-W — người lập trình không tự nghiệm thu phần mình viết; mọi lỗi phát hiện (`Fail`) bắt buộc tạo Bug Ticket trên Jira gắn mã Test Case tương ứng.

---

## 1. Tổng quan phân bổ Test Case Đợt 1

| STT | Module | Happy Path | Negative Case | Edge Case | Tổng số TC |
| :-: | :--- | :-: | :-: | :-: | :-: |
| 1 | Đăng nhập & Phân quyền | 3 | 3 | 2 | **8** |
| 2 | Tra cứu thuốc/hoạt chất & Tồn kho chi nhánh | 4 | 2 | 3 | **9** |
| 3 | Đặt giữ thuốc (Tải ảnh đơn thuốc) | 3 | 4 | 2 | **9** |
| | **Tổng cộng Đợt 1** | **10** | **9** | **7** | **26** |

**Chú giải cột Trạng thái:**
- `Chưa kiểm thử` (Not Run): Sẵn sàng chờ chạy kiểm thử chéo sau khi merge API/UI vào `develop`.
- `Đạt` (Pass) / `Lỗi` (Fail) / `Bị chặn` (Blocked): Cập nhật trong quá trình chạy kiểm thử (Tuần 5 & Tuần 7).

---

## 2. Danh sách Test Case chi tiết

### 2.1. Module: Đăng nhập & Phân quyền

| Mã TC | Module | Tên Test Case | Điều kiện tiên quyết | Các bước thực hiện | Kết quả mong đợi | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **TC-AUTH-01** | Đăng nhập & Phân quyền | `[Happy Path]` Đăng nhập thành công với tài khoản Khách hàng (`CUSTOMER`) | Đã có tài khoản `CUSTOMER` đang hoạt động (`is_active = 1`) trong bảng `users`. | 1. Mở trang Đăng nhập.<br>2. Nhập đúng số điện thoại/email và mật khẩu của tài khoản `CUSTOMER`.<br>3. Nhấn nút **Đăng nhập**. | Hệ thống xác thực thành công, cấp phiên đăng nhập (JWT/Session), chuyển hướng về Trang chủ (`/`) và hiển thị tên khách hàng trên thanh điều hướng. | Chưa kiểm thử |
| **TC-AUTH-02** | Đăng nhập & Phân quyền | `[Happy Path]` Đăng nhập thành công với tài khoản Dược sĩ (`PHARMACIST`) | Đã có tài khoản `PHARMACIST` (`is_active = 1`) gắn với 1 chi nhánh (`branch_id`). | 1. Mở trang Đăng nhập.<br>2. Nhập đúng thông tin đăng nhập của tài khoản `PHARMACIST`.<br>3. Nhấn nút **Đăng nhập**. | Hệ thống đăng nhập thành công, chuyển hướng đến **Dashboard Dược sĩ** (`/pharmacist`) và chỉ hiển thị danh sách đơn đặt giữ thuộc chi nhánh được phân công. | Chưa kiểm thử |
| **TC-AUTH-03** | Đăng nhập & Phân quyền | `[Happy Path]` Đăng nhập thành công với tài khoản Quản lý (`MANAGER`) | Đã có tài khoản `MANAGER` (`is_active = 1`). | 1. Mở trang Đăng nhập.<br>2. Nhập đúng thông tin đăng nhập của tài khoản `MANAGER`.<br>3. Nhấn nút **Đăng nhập**. | Hệ thống đăng nhập thành công, chuyển hướng đến **Dashboard Quản lý** (`/manager`), hiển thị đầy đủ dữ liệu tồn kho và báo cáo đơn hàng toàn chuỗi. | Chưa kiểm thử |
| **TC-AUTH-04** | Đăng nhập & Phân quyền | `[Negative]` Đăng nhập thất bại khi nhập sai mật khẩu | Đã có tài khoản hợp lệ trong hệ thống. | 1. Mở trang Đăng nhập.<br>2. Nhập đúng SĐT/email nhưng nhập sai mật khẩu.<br>3. Nhấn nút **Đăng nhập**. | Hệ thống từ chối đăng nhập (HTTP `401`), hiển thị thông báo lỗi chung *"Thông tin đăng nhập không chính xác"* (không tiết lộ email/SĐT có tồn tại hay không). | Chưa kiểm thử |
| **TC-AUTH-05** | Đăng nhập & Phân quyền | `[Negative]` Đăng nhập thất bại với tài khoản bị khóa (`is_active = 0`) | Tài khoản tồn tại nhưng có `is_active = 0` trong CSDL. | 1. Mở trang Đăng nhập.<br>2. Nhập đúng SĐT/email và mật khẩu của tài khoản bị khóa.<br>3. Nhấn nút **Đăng nhập**. | Hệ thống chặn đăng nhập (HTTP `403`), hiển thị thông báo *"Tài khoản của bạn hiện đang bị khóa. Vui lòng liên hệ quản trị viên."* | Chưa kiểm thử |
| **TC-AUTH-06** | Đăng nhập & Phân quyền | `[Negative]` Khách hàng cố tình truy cập trái phép trang Dược sĩ / Quản lý | Người dùng đang đăng nhập bằng vai trò `CUSTOMER`. | 1. Nhập trực tiếp URL `/pharmacist` hoặc `/manager` trên thanh địa chỉ.<br>2. Thử gọi trực tiếp API duyệt đơn của Dược sĩ kèm token của `CUSTOMER`. | Frontend chuyển hướng về trang thông báo không có quyền (`403 Forbidden`) hoặc Trang chủ (`/`). Backend trả về HTTP `403 Forbidden` và không thực thi thao tác. | Chưa kiểm thử |
| **TC-AUTH-07** | Đăng nhập & Phân quyền | `[Edge Case]` Bỏ trống hoặc nhập toàn khoảng trắng vào ô tài khoản/mật khẩu | Đang ở màn hình Đăng nhập. | 1. Để trống cả 2 ô hoặc chỉ nhập dấu cách (`"   "`).<br>2. Nhấn nút **Đăng nhập**. | Form validate ngay tại Frontend, không gửi request API, hiển thị thông báo yêu cầu nhập đầy đủ SĐT/email và mật khẩu. | Chưa kiểm thử |
| **TC-AUTH-08** | Đăng nhập & Phân quyền | `[Edge Case]` Phiên đăng nhập hết hạn (Token Expired) khi đang thao tác | Người dùng đang đăng nhập, sau đó token hết hạn hoặc bị xóa khỏi trình duyệt. | 1. Xóa/sửa token thành chuỗi hết hạn.<br>2. Thực hiện tải lại trang `/pharmacist` hoặc gửi yêu cầu API cần xác thực. | Hệ thống trả về `401 Unauthorized`, tự động đăng xuất phiên hiện tại và điều hướng về trang Đăng nhập kèm thông báo *"Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại."* | Chưa kiểm thử |

---

### 2.2. Module: Tra cứu thuốc/hoạt chất & Tồn kho chi nhánh

| Mã TC | Module | Tên Test Case | Điều kiện tiên quyết | Các bước thực hiện | Kết quả mong đợi | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **TC-MED-01** | Tra cứu thuốc & Tồn kho | `[Happy Path]` Tìm kiếm thuốc theo tên thương mại chính xác | CSDL có dữ liệu thuốc mẫu (ví dụ: `Panadol Extra`, `Augmentin 625mg`). | 1. Mở Trang chủ (`/`).<br>2. Nhập từ khóa `Panadol Extra` vào ô tìm kiếm.<br>3. Nhấn Enter hoặc nút **Tìm kiếm**. | Hệ thống hiển thị đúng kết quả `Panadol Extra` gồm: tên thuốc, hoạt chất, dạng bào chế, hàm lượng, giá bán, nhãn kê đơn/không kê đơn. | Chưa kiểm thử |
| **TC-MED-02** | Tra cứu thuốc & Tồn kho | `[Happy Path]` Tìm kiếm thuốc theo tên hoạt chất | CSDL có nhiều thuốc cùng hoạt chất `Paracetamol` (ví dụ: `Panadol Extra`, `Efferalgan 500mg`). | 1. Mở Trang chủ (`/`).<br>2. Nhập từ khóa `Paracetamol` vào ô tìm kiếm.<br>3. Nhấn **Tìm kiếm**. | Hệ thống liệt kê tất cả các thuốc chứa hoạt chất `Paracetamol` có trong danh mục (`Panadol Extra`, `Efferalgan 500mg`, ...). | Chưa kiểm thử |
| **TC-MED-03** | Tra cứu thuốc & Tồn kho | `[Happy Path]` Xem chi tiết thuốc và trạng thái tồn kho theo từng chi nhánh | Thuốc có dữ liệu tồn kho ở ít nhất 2 chi nhánh (1 chi nhánh còn hàng, 1 chi nhánh hết hàng). | 1. Nhấn vào một thuốc từ danh sách kết quả tìm kiếm.<br>2. Cuộn xuống mục **Tồn kho theo chi nhánh**. | Hiển thị đầy đủ thông tin thuốc và bảng tồn kho theo từng chi nhánh (tên chi nhánh, địa chỉ, giờ mở cửa, trạng thái **Còn hàng** / **Sắp hết** / **Hết hàng** khớp với `quantity_available`). | Chưa kiểm thử |
| **TC-MED-04** | Tra cứu thuốc & Tồn kho | `[Happy Path]` Lọc danh sách thuốc theo chi nhánh còn hàng và phân loại kê đơn (Rx/OTC) | CSDL có cả thuốc kê đơn (`requires_prescription = 1`) và không kê đơn (`0`). | 1. Chọn bộ lọc chi nhánh cụ thể (ví dụ: *Chi nhánh Quận 1*).<br>2. Bật bộ lọc **Thuốc kê đơn (Rx)** hoặc **Không kê đơn (OTC)**.<br>3. Quan sát danh sách. | Danh sách cập nhật chính xác theo chi nhánh và phân loại đã chọn; thuốc kê đơn hiển thị rõ huy hiệu **"Thuốc kê đơn (Rx) — Cần đơn bác sĩ"**. | Chưa kiểm thử |
| **TC-MED-05** | Tra cứu thuốc & Tồn kho | `[Negative]` Tìm kiếm với từ khóa không tồn tại trong hệ thống | Hệ thống đang hoạt động bình thường. | 1. Nhập từ khóa không tồn tại (ví dụ: `ThuocKhongTonTaiXYZ999`).<br>2. Nhấn **Tìm kiếm**. | Hệ thống không báo lỗi crash; hiển thị trạng thái trống (Empty State) thân thiện: *"Không tìm thấy thuốc hoặc hoạt chất phù hợp"* kèm gợi ý kiểm tra lại chính tả hoặc hỏi Chatbot/Dược sĩ. | Chưa kiểm thử |
| **TC-MED-06** | Tra cứu thuốc & Tồn kho | `[Negative]` Kiểm thử bảo mật SQL Injection / XSS qua ô tìm kiếm thuốc | Hệ thống đang hoạt động bình thường. | 1. Nhập chuỗi `' OR '1'='1` hoặc `<script>alert(1)</script>` vào ô tìm kiếm.<br>2. Nhấn **Tìm kiếm**. | Backend sử dụng Prepared Statement (MySQL2), không lộ lỗi SQL hay trả về toàn bộ bảng; Frontend escape HTML, không thực thi mã JavaScript. | Chưa kiểm thử |
| **TC-MED-07** | Tra cứu thuốc & Tồn kho | `[Edge Case]` Tìm kiếm không phân biệt chữ hoa/thường và có khoảng trắng thừa | CSDL có thuốc `Amlodipin 5mg`. | 1. Nhập `"   aMLoDiPiN   "` vào ô tìm kiếm.<br>2. Nhấn **Tìm kiếm**. | Hệ thống tự động trim khoảng trắng thừa, tìm kiếm case-insensitive và trả về đúng kết quả `Amlodipin 5mg`. | Chưa kiểm thử |
| **TC-MED-08** | Tra cứu thuốc & Tồn kho | `[Edge Case]` Hiển thị cảnh báo tồn kho khi số lượng khả dụng dưới ngưỡng (`reorder_threshold`) hoặc bằng 0 | Một chi nhánh có `quantity_available = 0`, chi nhánh khác có `0 < quantity_available <= reorder_threshold` (ví dụ: còn 5 hộp, ngưỡng 10). | 1. Mở trang chi tiết thuốc tương ứng.<br>2. Kiểm tra nhãn trạng thái tại hai chi nhánh trên. | Chi nhánh `quantity_available = 0` hiển thị **Hết hàng** (không cho chọn giữ thuốc đó). Chi nhánh dưới ngưỡng hiển thị cảnh báo **Sắp hết hàng**. | Chưa kiểm thử |
| **TC-MED-09** | Tra cứu thuốc & Tồn kho | `[Edge Case]` Tìm kiếm với chuỗi quá dài (> 255 ký tự) hoặc ký tự đặc biệt | Đang ở màn hình Tra cứu thuốc (`/`). | 1. Dán chuỗi 300 ký tự gồm ký tự đặc biệt (`!@#$%^&*()_+`) vào ô tìm kiếm.<br>2. Nhấn **Tìm kiếm**. | Hệ thống xử lý an toàn (giới hạn độ dài input hoặc cắt chuỗi hợp lệ), không lỗi `500 Internal Server Error`, trả về kết quả trống hợp lệ. | Chưa kiểm thử |

---

### 2.3. Module: Đặt giữ thuốc (Tải ảnh đơn thuốc)

| Mã TC | Module | Tên Test Case | Điều kiện tiên quyết | Các bước thực hiện | Kết quả mong đợi | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **TC-RES-01** | Đặt giữ thuốc (Tải ảnh đơn) | `[Happy Path]` Tạo đơn đặt giữ thuốc thành công với ảnh đơn thuốc JPG/PNG hợp lệ | Có ít nhất 1 chi nhánh đang hoạt động (`is_active = 1`); có file ảnh đơn thuốc `.jpg` dung lượng 1.5MB. | 1. Mở trang Đặt giữ thuốc (`/reservation`).<br>2. Nhập họ tên, SĐT hợp lệ (`0901234567`), chọn chi nhánh nhận hàng.<br>3. Tải lên ảnh đơn thuốc `.jpg` (1.5MB) và nhập ghi chú.<br>4. Nhấn **Gửi yêu cầu đặt giữ**. | Ảnh được upload thành công, tạo bản ghi mới trong bảng `prescriptions` với trạng thái `PENDING` và sinh mã đặt giữ (`reservation_code`) duy nhất; màn hình hiển thị thông báo thành công kèm mã đơn. | Chưa kiểm thử |
| **TC-RES-02** | Đặt giữ thuốc (Tải ảnh đơn) | `[Happy Path]` Xem trước (Preview) và thay đổi ảnh đơn thuốc trước khi gửi | Đang ở trang `/reservation`, có sẵn 2 file ảnh `.png` và `.webp` hợp lệ (< 5MB). | 1. Chọn tải lên ảnh 1 (`.png`).<br>2. Kiểm tra ảnh xem trước hiển thị trên giao diện.<br>3. Nhấn nút xóa/thay ảnh và chọn ảnh 2 (`.webp`).<br>4. Nhấn **Gửi yêu cầu đặt giữ**. | Giao diện hiển thị đúng ảnh xem trước mới nhất (ảnh 2), gửi lên server đúng file ảnh 2 và lưu thành công. | Chưa kiểm thử |
| **TC-RES-03** | Đặt giữ thuốc (Tải ảnh đơn) | `[Happy Path]` Đồng bộ đơn mới sang màn hình Dashboard Dược sĩ của đúng chi nhánh | Đơn đặt giữ vừa tạo thành công ở **TC-RES-01** tại *Chi nhánh A*. | 1. Đăng nhập tài khoản `PHARMACIST` thuộc *Chi nhánh A*.<br>2. Mở `/pharmacist`. | Đơn đặt giữ mới xuất hiện đầu danh sách chờ duyệt (`PENDING`), hiển thị đúng tên khách, SĐT, ghi chú và xem được rõ nét ảnh đơn thuốc đã tải lên. | Chưa kiểm thử |
| **TC-RES-04** | Đặt giữ thuốc (Tải ảnh đơn) | `[Negative]` Từ chối tải lên file sai định dạng (`.pdf`, `.exe`, `.txt`, `.docx`) | Đang ở trang `/reservation`, chuẩn bị file `don-thuoc.pdf` hoặc `script.exe`. | 1. Điền đầy đủ thông tin khách hàng và chi nhánh.<br>2. Chọn tải lên file `.pdf` hoặc `.exe`.<br>3. Nhấn **Gửi yêu cầu đặt giữ**. | Hệ thống từ chối file (Frontend chặn chọn và Backend `upload.middleware.js` trả lỗi), hiển thị thông báo: *"Định dạng ảnh đơn thuốc không hợp lệ. Chỉ chấp nhận JPG, PNG, WEBP."* Không tạo bản ghi trong CSDL. | Chưa kiểm thử |
| **TC-RES-05** | Đặt giữ thuốc (Tải ảnh đơn) | `[Negative]` Từ chối tải lên ảnh vượt quá giới hạn dung lượng (> 5MB) | Chuẩn bị file ảnh `.jpg` có dung lượng 6.5MB. | 1. Điền đầy đủ thông tin hợp lệ.<br>2. Chọn tải lên file ảnh 6.5MB.<br>3. Nhấn **Gửi yêu cầu đặt giữ**. | Hệ thống chặn upload (giới hạn `5MB` theo `upload.middleware.js`), hiển thị thông báo rõ ràng *"Dung lượng ảnh vượt quá 5MB, vui lòng chọn ảnh nhẹ hơn."* | Chưa kiểm thử |
| **TC-RES-06** | Đặt giữ thuốc (Tải ảnh đơn) | `[Negative]` Gửi yêu cầu đặt giữ nhưng thiếu thông tin bắt buộc (SĐT, chi nhánh hoặc chưa đính kèm ảnh đơn) | Đang ở trang `/reservation`. | 1. Lần lượt thử gửi form khi: (a) Chưa tải ảnh đơn thuốc; (b) Chưa chọn chi nhánh; (c) Bỏ trống họ tên hoặc SĐT.<br>2. Nhấn **Gửi yêu cầu đặt giữ**. | Form hiển thị lỗi validation tương ứng tại từng trường thiếu, không gọi API tạo đơn và không tạo dữ liệu rác trong bảng `prescriptions`. | Chưa kiểm thử |
| **TC-RES-07** | Đặt giữ thuốc (Tải ảnh đơn) | `[Negative]` Nhập số điện thoại sai định dạng Việt Nam | Đang ở trang `/reservation`. | 1. Nhập SĐT không hợp lệ (ví dụ: `12345`, `0901234567890`, `09abc12345`).<br>2. Tải ảnh hợp lệ, chọn chi nhánh và nhấn **Gửi yêu cầu đặt giữ**. | Hệ thống báo lỗi định dạng số điện thoại không hợp lệ (yêu cầu SĐT Việt Nam 10 chữ số, bắt đầu bằng `03/05/07/08/09` hoặc `+84`). | Chưa kiểm thử |
| **TC-RES-08** | Đặt giữ thuốc (Tải ảnh đơn) | `[Edge Case]` Tải lên ảnh sát ngưỡng giới hạn dung lượng (đúng 5.0MB) | Chuẩn bị file ảnh `.jpg` có dung lượng chính xác `<= 5,242,880 bytes` (5MB). | 1. Điền đầy đủ thông tin hợp lệ và chọn ảnh 5.0MB.<br>2. Nhấn **Gửi yêu cầu đặt giữ**. | Hệ thống chấp nhận ảnh hợp lệ sát biên, upload thành công và tạo đơn ở trạng thái `PENDING`. | Chưa kiểm thử |
| **TC-RES-09** | Đặt giữ thuốc (Tải ảnh đơn) | `[Edge Case]` Người dùng nhấn đúp (double-click) liên tục vào nút "Gửi yêu cầu đặt giữ" | Đang ở trang `/reservation`, đã điền đủ thông tin và chọn ảnh hợp lệ. | 1. Nhấn nhanh 2–3 lần liên tiếp vào nút **Gửi yêu cầu đặt giữ**. | Nút chuyển ngay sang trạng thái loading/disabled sau lần nhấn đầu tiên; hệ thống chỉ tạo **duy nhất 1 đơn đặt giữ**, không bị trùng lặp bản ghi. | Chưa kiểm thử |

---

## 3. Kế hoạch mở rộng Test Case Đợt 2 (Hướng tới >= 50 Test Cases)

Để hoàn thiện đủ bộ `>= 50` Test Cases theo WBS 5.1.1 trong các tuần tiếp theo (Tuần 5–6), bộ Test Case đợt 2 sẽ bổ sung các module:
- **Dashboard Dược sĩ duyệt/từ chối đơn & tự động giữ/trừ tồn kho** (dự kiến 10 TC)
- **Thông báo nhận hàng & Báo cáo quản lý tồn kho** (dự kiến 8 TC)
- **Chatbot AI (RAG tờ HDSD, khuyến cáo dược sĩ, bộ lọc PII, Tool Calling)** (dự kiến 10 TC — đồng bộ với kịch bản trong [chatbot-safety-prompt.md](./chatbot-safety-prompt.md))
