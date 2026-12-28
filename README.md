# Coffee Query · Ôn tập IT004

[Mở trang ôn tập trên Vercel](https://coffeequery-it004.vercel.app/) · [Thử đề 101](https://coffeequery-it004.vercel.app/#exam/101) · [Thử đề 301](https://coffeequery-it004.vercel.app/#exam/301)

Web tĩnh cho 12 đề thuộc hai năm học 2025–2026 và 2024–2025. Mở trang và chọn một đề. Người học không cần cài phần mềm, tạo tài khoản hoặc kết nối SQL Server. Mỗi người dùng bộ nhớ của trình duyệt trên thiết bị đang học. Không có bảng điểm tập trung.

- **Đủ đề** là chế độ mặc định, gồm 9 câu và chấm trên 10 điểm. Mỗi câu mở một trình soạn thảo trống khi làm lần đầu. Các câu chạy độc lập.
  - **Phần 1 (3 điểm)** — Cơ sở dữ liệu trống. Tự tạo bảng, khai báo khóa chính và khóa ngoại.
  - **Phần 2 (2 điểm)** — Có sẵn 6 bảng với khóa và 0 dòng dữ liệu. Tự viết các ràng buộc và trigger. Mỗi lần chạy đều bắt đầu từ lược đồ chuẩn.
  - **Phần 3 (5 điểm)** — 6 bảng đã có dữ liệu từ ScriptData hoặc bộ mô phỏng của đề. Viết trực tiếp các truy vấn. Bài làm ở hai phần đầu không ảnh hưởng đến dữ liệu phần 3.
- **Chỉ phần 3** là lựa chọn luyện riêng năm câu truy vấn, mở thẳng câu 3.1.
- Cả luyện tập và thi thử đều chặn CTE dạng `WITH tên AS (...)` khi chạy và chấm bài. Các lời giải dùng truy vấn con, JOIN hoặc HAVING. Web vẫn hỗ trợ bí danh AS và TOP (1) WITH TIES để lấy các dòng đồng hạng.
- Thời gian thi thử là 75 phút, lấy theo đề đầy đủ. Chế độ luyện tập tự do không giới hạn thời gian. Cấu trúc này không xác nhận nội dung thi năm nay.
- Chọn **Lược đồ** để xem từng bảng và mở thêm các dòng. Dữ liệu ca 1–2 gồm 115 dòng cho QLRESORT, ca 3 gồm 58 dòng cho QLTUTHIEN. Các trường nhận dạng cá nhân đã được thay thế, ngày theo ISO và chuỗi dữ liệu không dấu. Những bất nhất về ngày, tổng tiền được giữ lại và ghi chú trên trang chi tiết đề.
- Trong trình soạn thảo, **F5** hoặc **Ctrl + Enter** thực thi, **Ctrl + S** lưu, **Ctrl + Space** hiện gợi ý hàm. Bôi đen mã để chạy một đoạn mà không chấm. Dùng **Nộp lại** sau khi sửa câu đã nộp. Có thể tải bài đã nộp thành tệp SQL hoặc ZIP.

## Học kỳ 1 năm 2024–2025

Chọn **2024–2025** để lọc sáu đề từ PDF thực hành. Mã có tiền tố năm trong đường dẫn và lịch sử để giữ riêng bài cùng số. Dữ liệu có dấu do nhóm phát triển tạo để luyện tập. Mỗi câu truy vấn có hai bộ kiểm thử đối chiếu với SQL Server. Mở Quy ước luyện tập để xem cách hiểu đề và tên các cột kết quả.

| Đề | Tệp khởi tạo trong CSDL trống | Khác biệt |
|---|---|---|
| [101](https://coffeequery-it004.vercel.app/#exam/2024-101), 102 | QLPT_101_102.sql | Không có LoaiPT |
| [201](https://coffeequery-it004.vercel.app/#exam/2024-201) | QLPT_201.sql | Có LoaiPT và NgayThue |
| [202](https://coffeequery-it004.vercel.app/#exam/2024-202) | QLPT_202.sql | Có LoaiPT và không có NgayThue |
| [301](https://coffeequery-it004.vercel.app/#exam/2024-301), 302 | QLKB.sql | Dùng nvarchar(12) cho BENHNHAN.CCCD để sửa lỗi in nvachar |

Các đề QLPT có 113 dòng dữ liệu mẫu, QLKB có 78 dòng. Các tệp khởi tạo chỉ dùng để luyện riêng phần 3 trên SQL Server.

## Luyện hàm T-SQL

Ví dụ cho câu 2.2 đề 101

```sql
ALTER TABLE KHACHHANG
ADD CONSTRAINT CHECKSDT
CHECK (LEFT(SoDT, 1) = '0');
```

Các hàm dùng chung cho truy vấn, ràng buộc và biểu thức được hỗ trợ trong trigger.

- Chuỗi gồm `LEFT`, `RIGHT`, `SUBSTRING`, `LEN`, `CHARINDEX`, `PATINDEX`, `STUFF`, `REPLICATE`, `REVERSE` và `CONCAT`. Có thể dùng mẫu `LIKE '0[39]%'`.
- Ngày giờ gồm `DATEADD`, `DATEDIFF`, `DATEPART`, `DATENAME`, `DATEFROMPARTS`, `EOMONTH` và `GETDATE`. Dùng ngày ISO để tránh mơ hồ. Tên thứ và tháng theo tiếng Anh, tuần bắt đầu từ Chủ nhật. `GETDATE()` lấy giờ máy đang học.
- Chuyển kiểu gồm `CAST`, `TRY_CAST`, `CONVERT`, `TRY_CONVERT` cho các kiểu thông dụng. Ví dụ `CONVERT(varchar(10), NgayDat, 103)` trả ngày theo dạng dd/mm/yyyy. Hỗ trợ một số mẫu `FORMAT`.

Kiểm thử tự động so sánh với các kết quả SQL Server lưu sẵn trong `engine/sqlserver-results.json`. Không cần kết nối máy chủ SQL khi chạy test.
- Muốn học cùng nhau, gửi URL trang tổng quan hoặc đường dẫn tới chi tiết đề. Đường dẫn trong màn hình làm bài phụ thuộc lịch sử riêng của từng trình duyệt.

## Giới hạn chấm

Web chạy SQLite trong Web Worker, hủy sau 10 giây nếu quá thời gian. Câu 2.3 mô phỏng IF EXISTS và một số dạng UPDATE với inserted hoặc deleted. Mỗi đề 2024–2025 dùng một UPDATE trong thân trigger. Biến, thủ tục, quy tắc so sánh chuỗi, ép kiểu ngầm, DATALENGTH, độ chính xác của số và thời gian có thể khác SQL Server. Dùng CONCAT khi cần nối biểu thức phức tạp. Đây là công cụ ôn tập cá nhân. Các lời giải và đáp án được chuyển đến trình duyệt, không dùng để tổ chức thi thật.

Phần 3 đối chiếu với kết quả của lời giải tham khảo chạy trước trên Microsoft SQL Server trên hai bộ dữ liệu. Phần 1 và 2 dùng kiểm tra lược đồ và các tình huống thử. Một đáp án vượt qua các trường hợp này vẫn có thể sai trên bộ khác. Điểm và lời giải không phải của trường.

## Xuất bản hoặc sửa mã

- Sau khi build, thư mục **dist** chứa giao diện và dữ liệu. Khi tự triển khai lên một máy chủ web tĩnh, đưa toàn bộ nội dung của thư mục này lên thư mục gốc của website HTTPS, bao gồm cả tệp worker, phông chữ, JSON, SQL và thông báo giấy phép.
- Để sửa mã, dùng Node.js 22 hoặc 24. Chạy `npm ci`, `npm run build`, rồi `npm test` ở thư mục gốc. Có thể chạy `python -m http.server 8790 --bind 127.0.0.1 --directory dist` để kiểm tra tại http://127.0.0.1:8790 trên máy cá nhân.
- Dữ liệu ẩn danh và kết quả tham khảo nằm trong `static/course.json`. Cần tính lại kết quả khi đổi dữ liệu chấm. Hai tệp QLRESORT.sql và QLTUTHIEN.sql khởi tạo bảng và dữ liệu trên SQL Server khi đã chọn một CSDL trống.

## Cập nhật trên Vercel

Repo dùng thư mục gốc làm Root Directory, Framework Preset **Other**, cài bằng `npm ci`, chạy `npm run build && npm test` và xuất bản `dist`. Cấu hình có sẵn trong `vercel.json`, không cần biến môi trường hay máy chủ SQL.

Sửa tệp nguồn trong `web`, `engine` hoặc `static`. Sau khi kiểm thử, commit và push lên `main` để Vercel triển khai bản mới. Kiểm tra commit và trạng thái **Ready** trong **Deployments**. Chia sẻ tên miền production để người học giữ được tiến độ trên cùng một trình duyệt. Tiến độ không tự chuyển giữa các tên miền.

Xem [hướng dẫn kết nối GitHub với Vercel](https://vercel.com/docs/git/vercel-for-github) và [cấu hình vercel.json](https://vercel.com/docs/project-configuration/vercel-json).
