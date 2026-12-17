# Tài nguyên 3.0.1

Mã game xuất phát từ CHE-FARM-V3.html do người dùng cung cấp. Phần cảnh vật và nhân vật được vẽ bằng Canvas. Không có máy chủ ảnh hoặc CDN cần thiết khi chơi.

- assets/nunito.woff là phông giao diện Nunito đã rút gọn từ V3. Xem assets/nunito-OFL.txt.
- assets/bevan.woff2 là Bevan Latin 400 từ @fontsource/bevan. Xem assets/bevan-OFL.txt. Bản build dùng Bevan thay URW Bookman của V3 cho logo và một số tiêu đề. Đã chỉnh kích thước chữ logo cho vừa khung.

scripts/build.mjs nhúng phông và nội dung giấy phép vào HTML. Khi thay phông, cập nhật đồng thời tên tệp và ghi chú giấy phép. Các thông báo này dành cho phông chữ, không cấp giấy phép riêng cho mã game.
