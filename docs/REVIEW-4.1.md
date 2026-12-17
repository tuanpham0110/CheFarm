# Rà soát CHE FARM 4.1.0

Ngày 17/12/2026 • [Bản công khai](https://che-farm-long-coc.kh-ng-gian-l-4301.chatgpt.site)

| Mức độ | Phát hiện | Thay đổi |
|---|---|---|
| Cao | Bản lưu lỗi JSON hoặc thiếu trường có thể chặn khởi tạo, bỏ qua bản dự phòng. | Kiểm tra dữ liệu trong `core/state.js`, thử lần lượt các khóa cũ và giữ bản chính bị lỗi trước khi thay thế. |
| Cao | Hai tab ghi dữ liệu mỗi giây có thể làm mất tiến trình. | Đối chiếu dữ liệu trước khi ghi, dừng tab cũ khi phát hiện thay đổi và cho phép tải lại. |
| Vừa | Khi chuyển tab, bộ đếm vẫn chạy và lưu ở nền. | Dừng vòng cập nhật định kỳ khi tab ẩn, tính bù lúc mở lại với giới hạn 4 giờ. |
| Vừa | Máy hoàn tất mẻ giữa một bước mô phỏng làm mất phần thời gian còn lại. | Chuyển phần giây dư sang mẻ kế tiếp, giữ quy tắc dừng khi kho đầy. |
| Vừa | Chỉ dẫn nhiệm vụ có thể chọn hái khi cây khô hoặc tưới khi búp đã chín. | Chọn công cụ theo trạng thái thực của cây. |
| Nhẹ | Phóng to khi mở menu nhân vật có thể khiến nút biến mất, trạng thái menu vẫn mở. | Đóng menu nhất quán khi zoom. Hỗ trợ Esc để thoát bảng hoặc hủy sắp xếp. |

## Kết quả

- `npm test` đạt cả 3 kiểm tra build, danh sách nguồn và phạm vi máy chủ preview.
- `npm run test:browser` đạt trên Chrome cho dev, dist và file, gồm chơi bằng thao tác chạm, sản xuất, bán, giao đơn, đầy kho, tính bù, sắp xếp và nhân công.
- `npm run test:online` đạt với hai phiên trình duyệt và SQLite cục bộ. Bao gồm phản hồi bị mất sau khi ghi, gửi lại, giới hạn đóng góp, nhận thưởng, khôi phục và hai tab.
- Bản công khai đã trả HTTP 200 cho trang game và lượt đọc Hội làng trên Chrome trong phiên mới. Đã xác nhận D1 có bảng `village_harvest`. Không ghi lượt giả lên máy chủ công khai.

## Giới hạn

Nông trại gắn với trình duyệt và địa chỉ web. Xóa dữ liệu trình duyệt sẽ mất tiến trình. Việc phát hiện ghi đè dùng localStorage, chưa phải khóa giao dịch giữa các tab. Giới hạn đóng góp dựa vào mã ngẫu nhiên và số lượt phía người chơi, có thể bị qua mặt nếu sửa dữ liệu cục bộ. Chưa thử tải đông người, Safari hay điện thoại thật.
