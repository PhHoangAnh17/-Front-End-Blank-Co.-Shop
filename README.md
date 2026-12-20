Blank & Co. Shop

Blank & Co. là website bán áo thun và hoodie mô phỏng cho học phần Lập trình Front-end (ITE). Người dùng có thể duyệt sản phẩm, chọn màu và kích cỡ, thêm vào giỏ, đặt hàng theo hình thức thanh toán khi nhận hàng (COD) và xem lịch sử đơn.

Dự án sử dụng HTML, CSS và JavaScript ES Modules. Danh mục được tải từ `data/db.json` bằng Fetch API. Tài khoản demo, phiên đăng nhập, giỏ và đơn hàng được mô phỏng bằng dữ liệu lưu trong trình duyệt.



## Các trang và chức năng

| Trang | Chức năng |
| --- | --- |
| [Trang chủ](index.html) | Giới thiệu cửa hàng, dẫn tới danh mục áo thun và hoodie, hiển thị sản phẩm nổi bật. |
| [Danh mục](catalog.html) | Tìm sản phẩm theo tên, lọc theo danh mục và giá, sắp xếp và phân trang. |
| [Chi tiết](product.html) | Mở từ thẻ sản phẩm để xem ảnh, chọn màu, kích cỡ và số lượng rồi thêm vào giỏ. |
| [Giỏ hàng](cart.html) | Xem từng biến thể, sửa số lượng, xóa món và kiểm tra tổng tiền. |
| [Tài khoản](account.html) | Đăng ký và đăng nhập mô phỏng. |
| [Thanh toán](checkout.html) và [Xác nhận](confirmation.html) | Kiểm tra thông tin giao hàng, đặt COD và hiển thị mã đơn sau khi đặt. |
| [Lịch sử đơn hàng](orders.html) | Hiển thị đơn hàng theo tài khoản khách đang đăng nhập. |
| [Quản trị](admin.html) | Có giao diện và kiểm tra quyền Admin. Thêm, sửa, xóa sản phẩm và tải danh sách đơn thực tế đang chờ triển khai. |

## Cấu trúc mã nguồn

```text
.
├── *.html                 Trang chức năng
├── assets/images/         Ảnh trang chủ và ảnh sản phẩm
├── css/                   CSS dùng chung và CSS theo trang
├── data/db.json           Danh mục, sản phẩm và biến thể
└── js/
    ├── storefront/        Trang chủ, Danh mục, Chi tiết
    ├── checkout/          Giỏ hàng, Tài khoản, Thanh toán, Xác nhận
    ├── orders/            Lịch sử đơn hàng
    ├── admin/             Giao diện và kiểm tra quyền quản trị
    └── shared/            Header, thành phần giao diện và xử lý dữ liệu chung
```

## Phân công

| Thành viên | Nhánh | Phần phụ trách |
| --- | --- | --- |
| Ông dà khó nết | `feat/storefront` | Trang chủ theo bản phác A4, Danh mục, Chi tiết sản phẩm, giao diện dùng chung và ảnh. |
| Thu Xòi | `feat/checkout` | Giỏ hàng, Tài khoản, Thanh toán và Xác nhận. |
| Quàng Anh | `feat/data-orders-admin` | Dữ liệu mẫu, xử lý dữ liệu dùng chung, Lịch sử đơn, Admin và tổng hợp báo cáo tiến độ. |

## Ghép nhánh và kiểm thử

1. Mỗi người kiểm thử phần của mình, commit và push lên nhánh phụ trách. Mở Pull Request vào `main` để nhóm xem các thay đổi.
2. Tạo `test/full-flow` từ `main` mới nhất và ghép các nhánh tính năng đã sẵn sàng. Nếu phát hiện lỗi, sửa trên nhánh phụ trách rồi cập nhật nhánh kiểm thử.
3. Chạy thử từ Danh mục đến Lịch sử đơn. Thêm cùng một mẫu ở hai size, kiểm tra giỏ sau khi tải lại, đăng nhập, đặt đơn COD và đối chiếu mã đơn giữa trang Xác nhận và Lịch sử đơn. Dùng tài khoản khách thứ hai để kiểm tra mỗi khách chỉ thấy đơn của mình.
4. Khi kiểm thử đạt, ghép các PR theo luồng Cửa hàng → Thanh toán → Lịch sử đơn, rồi chạy lại luồng chính trên `main`. Kiểm thử Quản trị riêng sau khi hoàn thiện chức năng.
