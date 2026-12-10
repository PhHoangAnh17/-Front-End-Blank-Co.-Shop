# -Front-End-Blank-Co.-Shop
môn học ITE

## Cấu trúc dự án

```text
shop/ (thư mục gốc của dự án)
├── README.md
├── index.html
├── catalog.html
├── product.html
├── cart.html
├── account.html
├── checkout.html
├── confirmation.html
├── orders.html
├── admin.html
├── css/
│   └── style.css
├── js/
│   ├── storefront/
│   │   ├── home.js
│   │   ├── catalog.js
│   │   └── product.js
│   ├── checkout/
│   │   ├── cart.js
│   │   ├── account.js
│   │   ├── checkout.js
│   │   └── confirmation.js
│   ├── orders/
│   │   └── orders.js
│   ├── admin/
│   │   └── admin.js
│   └── shared/
│       ├── ui.js
│       └── store.js
├── data/
│   └── db.json
├── assets/
│   └── images/
│       └── products/
└── docs/
    ├── bao-cao-tien-do.md
    └── evidence/
```

## Phân công và bàn giao

| Thành viên | Phụ trách | Tệp và thư mục | Bàn giao | Phối hợp với |

| Ông dà khó nết | Trang chủ, Danh mục, Chi tiết sản phẩm, CSS, UI dùng chung và ảnh sản phẩm | `index.html`, `catalog.html`, `product.html`, `js/storefront/`, `css/style.css`, `js/shared/ui.js`, `assets/images/products/` | Bản phác A4, bộ ảnh sản phẩm, ba trang và hướng dẫn dùng UI chung | Thành viên 2 về dữ liệu chuyển sang Giỏ hàng. Thành viên 3 về dữ liệu sản phẩm và đường dẫn ảnh. |


| Thu Xòi | Giỏ hàng, Tài khoản, Thanh toán và Xác nhận | `cart.html`, `account.html`, `checkout.html`, `confirmation.html`, `js/checkout/` | Luồng mua hàng và mẫu dữ liệu đơn đã lưu | Thành viên 1 về dữ liệu từ Chi tiết sản phẩm. Thành viên 3 về phiên đăng nhập, quyền truy cập và cấu trúc đơn hàng. |


| Quàng Anh | Dữ liệu mẫu, kho dữ liệu dùng chung, Lịch sử đơn, Admin và tổng hợp báo cáo tiến độ | `data/db.json`, `js/shared/store.js`, `orders.html`, `js/orders/`, `admin.html`, `js/admin/`, `docs/bao-cao-tien-do.md`, `docs/evidence/` | Cấu trúc dữ liệu dùng chung, trang Lịch sử đơn, trang quản trị và báo cáo tiến độ tổng hợp | Thành viên 1 về dữ liệu sản phẩm và đường dẫn ảnh. Thành viên 2 về phiên đăng nhập, quyền truy cập và cấu trúc đơn hàng. |

## Các điểm cần thống nhất

- Thành viên 1 và Thành viên 2 thống nhất cách chuyển sản phẩm, biến thể và số lượng từ trang Chi tiết sản phẩm sang Giỏ hàng.
- Thành viên 1 và Thành viên 3 thống nhất cấu trúc dữ liệu sản phẩm và đường dẫn ảnh trong `assets/images/products/`.
- Thành viên 2 và Thành viên 3 thống nhất cách quản lý phiên đăng nhập, quyền truy cập và cấu trúc đơn hàng.
- Cả nhóm thống nhất cách dùng UI chung và cùng kiểm thử luồng mua hàng sau khi ghép các phần.
