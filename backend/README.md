# PortMed Backend

## Chạy local

Dùng Node.js 20 trở lên và MySQL 8.0.29 trở lên. Từ thư mục `backend`, cài thư viện, tạo `.env` từ file mẫu nếu chưa có, và nạp schema bằng MySQL Workbench hoặc CLI.

```powershell
npm ci
Copy-Item .env.example .env
mysql -u root -p -e 'source database/schema.sql'
npm run dev
```

`database/schema.sql` tạo `portmed_db` và có thể chạy lại trên bản khung cũ để bổ sung cấu trúc. Nạp danh mục thuốc và tồn kho do nhóm BA cung cấp vào `medicines`, `branches` và `branch_inventory`. Tải [openapi.yaml](./openapi.yaml) vào Swagger Editor hoặc Postman để xem hợp đồng API và tên trường.

Để demo Sprint 3 trên MySQL phát triển, nạp thêm `database/demo-catalog.sql` bằng lệnh `mysql -u root -p -e 'source database/demo-catalog.sql'`. Tìm “hoat chat demo a” sẽ thấy thuốc demo A còn 12 hộp ở chi nhánh Demo Quận 1 và hết hàng ở chi nhánh Demo Quận 3.

Trên Windows, chạy `runportmed.bat` ở thư mục gốc sau khi cấu hình MySQL và khóa JWT trong `backend/.env`. Giao diện mặc định ở `http://localhost:5173`. Khách tạo tài khoản tại `/register`, còn dược sĩ và quản lý đăng nhập bằng tài khoản tạo từ CLI bên dưới.

| Biến môi trường | Dùng cho |
| --- | --- |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME` | Kết nối MySQL |
| `PORTMED_JWT_SECRET` | Ký JWT bằng khóa ngẫu nhiên tối thiểu 32 byte |
| `CLOUDINARY_URL` | Tải ảnh vào Cloudinary ở chế độ `authenticated` và ký liên kết có hiệu lực 120 giây |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Email trạng thái đơn, nhắc mua lại và mã đặt lại mật khẩu |
| `PORTMED_INTERNAL_API_KEY` | Khóa riêng tối thiểu 32 ký tự cho dịch vụ chatbot |

## Tài khoản và luồng đặt giữ

Khách tự đăng ký bằng số điện thoại và email để nhận thông báo. Vận hành tạo tài khoản nhân viên bằng CLI từ máy có quyền truy cập MySQL. Dược sĩ bắt buộc có chi nhánh. Quản lý có thể gắn với một chi nhánh hoặc xem tổng hợp toàn chuỗi khi bỏ đối số cuối.

```powershell
$env:PORTMED_STAFF_PASSWORD = Read-Host 'Mật khẩu tạm' -MaskInput
npm run create-staff -- PHARMACIST 0900000001 pharmacist@example.test "Dược sĩ chi nhánh 1" 1
Remove-Item Env:PORTMED_STAFF_PASSWORD
```

1. Khách đăng nhập, dùng `Authorization: Bearer <token>` rồi gửi `POST /api/prescriptions` dưới dạng multipart. Trường ảnh là `prescriptionImage`.
2. Dược sĩ tại chi nhánh lấy liên kết ảnh, duyệt với danh sách thuốc, số lượng và khung giờ nhận, hoặc từ chối kèm lý do. Khi duyệt, tồn khả dụng giảm và tồn đang giữ tăng trong cùng giao dịch với đơn.
3. Dược sĩ chuyển đơn sang `READY_FOR_PICKUP`, rồi sang `COMPLETED` sau khi đối chiếu đơn gốc tại quầy. Hủy hoặc hết hạn giữ sẽ hoàn lại tồn kho. Khách xem trạng thái và thông báo bằng tài khoản của mình.
4. Khách có thể đăng ký nhắc mua lại cho thuốc đã nhận. Ngày nhắc tính theo ngày hoàn tất đơn, chu kỳ và số ngày nhắc trước do khách chọn.

Báo cáo lấy đơn theo thời điểm tạo trong kỳ ngày, tuần hoặc tháng (giờ Việt Nam, tuần bắt đầu thứ Hai). Tỷ lệ hoàn thành và từ chối lấy số đơn từng trạng thái chia cho tổng đơn đã tạo trong kỳ. Cảnh báo sắp hết tính theo tồn khả dụng và ngưỡng của từng mặt hàng.

Dịch vụ chatbot gọi `/api/internal` bằng header `X-PortMed-Internal-Key`. Với yêu cầu đặt giữ, backend xác thực cả khách hàng và trả mã khởi tạo dùng một lần trong 15 phút. Ứng dụng chuyển mã đó vào form đặt giữ của khách. Người dùng nộp ảnh trực tiếp ở luồng đặt giữ.

Khi server chạy, tác vụ nền xử lý hằng phút để hoàn tồn khi hết hạn, gửi nhắc đến hạn và thử lại email còn chờ. Thông báo trong hệ thống được ghi cùng giao dịch cập nhật đơn.

## Kiểm thử

```powershell
npm test
$env:PORTMED_TEST_MYSQL_PORT = '3306'
npm test
```

Lần chạy kèm cổng thực hiện kiểm thử tích hợp HTTP. Bộ test kết nối MySQL tại `127.0.0.1`, tạo một cơ sở dữ liệu ngẫu nhiên mang tiền tố `portmed_test_` rồi xóa cơ sở dữ liệu đó khi xong. Dùng tài khoản MySQL có quyền tạo và xóa cơ sở dữ liệu thử nghiệm qua `PORTMED_TEST_MYSQL_USER` và `PORTMED_TEST_MYSQL_PASSWORD`. Kiểm thử dùng giá trị giả cho Cloudinary và SMTP.
