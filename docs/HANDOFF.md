# Hướng dẫn cho nhóm phát triển

## Bản 4.1 và Hội làng

- `src/game/village.js` quản lý số lượt hái trong ngày, trạng thái gửi, thưởng và giao diện. `src/game/crops.js` đếm lần hái thành công, kể cả nhân công. Khi tính bù qua nửa đêm chỉ ghi lượt thuộc ngày hiện tại theo UTC+7.
- `sites/che-farm-long-coc/worker/index.js` xử lý GET và POST tại `/api/village`. Worker nhận mã ngẫu nhiên thay đổi mỗi ngày và số lượt tích lũy khi người chơi bấm góp. D1 giữ số lớn nhất theo ngày và mã. Tổng của làng và số nhà được đọc cùng giao dịch ghi. Chỉ bật giao diện này ở bản Worker.
- Dùng `npm run test:online` để dựng Worker và chạy hai phiên Chrome trên cơ sở dữ liệu SQLite độc lập với dữ liệu thật. Máy chủ thử nghiệm chỉ lắng nghe trên máy cục bộ. Sau khi sửa mã nguồn, luôn chạy lại `npm run build:online` trước khi cập nhật Sites.
- `loadFarm` thử lần lượt các khóa cũ khi bản chính lỗi, giữ nội dung lỗi của khóa chính ở `chefarm_longcoc_64_damaged` trước khi ghi bản thay thế. Kiểm tra mẫu dữ liệu trước khi thay đổi cấu trúc lưu. Nếu tab khác cập nhật dữ liệu, tab cũ sẽ dừng.
- Chưa có đăng nhập hay xác minh hành động từ máy chủ. Nếu dùng thưởng có giá trị ngoài game, cần xác thực tài khoản và kiểm tra hành động ở máy chủ trước khi mở thưởng.

## Chỗ cần sửa

| Việc | Tệp chính |
|---|---|
| Giá, thời lượng, điều kiện mở khóa, bảng màu | src/core/catalog.js |
| Tài nguyên khởi tạo, tương thích bản lưu, ghi dữ liệu | src/core/state.js |
| Luống, gieo, tưới, hái, việc của nhân vật | src/game/crops.js, src/game/farmer.js |
| Kho, hàng chờ, chất lượng và đơn | src/game/inventory.js, production.js, orders.js trong cùng thư mục |
| Thời tiết, thời gian ngoại tuyến, thuê người | src/game/clock.js |
| Mục tiêu và phần thưởng | src/game/quests.js |
| Bố trí bản đồ theo chiều màn hình, tọa độ | src/core/camera.js |
| Vẽ cảnh, công trình, người, động tác, biểu tượng | src/art/ |
| Màn hình đầu, HUD, bảng, chạm và kéo | src/ui/, src/index.html, src/style.css |
| Vòng vẽ và khởi tạo | src/main.js |
| Thứ tự nạp, tạo HTML, chạy thử | src/order.json, scripts/ |

Các tệp JS dùng chung phạm vi toàn cục của script trình duyệt như V3 để giữ các trình xử lý onclick. Khi thêm hàm, tránh trùng tên. Đặt phần khai báo trước đoạn khởi tạo sử dụng nó. Không sửa tay tệp trong dist vì build sẽ ghi lại tệp đó. Nên chia nhánh theo tính năng, chỉ gửi các thay đổi trong source, kiểm thử và tài liệu liên quan. Đính kèm ảnh hoặc video trước và sau nếu sửa giao diện.

## Luồng dữ liệu

1. input.js nhận sự kiện con trỏ, camera.js đổi tọa độ. farmer.js kiểm tra điều kiện qua startAt và xếp S.jobs. farmerTick đưa nhân vật tới ô, sau đó act trong crops.js trừ tài nguyên.
2. clock.js tăng S.clock theo giây. Khi chạy bù, tick chia thời gian thành các bước tối đa một giây. world trong art/map.js chỉ huy phần vẽ theo khung hình.
3. Trong production.js, queue lấy đúng một lô nguyên liệu. collect trả lô đã hoàn tất về kho. Khi ngăn ra đầy, hàng chờ tạm dừng. Không trừ nguyên liệu lần hai lúc thu.
4. S.stock là số lượng. Với chè, S.bins giữ từng lô. Mã lô bằng hai lần chỉ số loại chè cộng 1 nếu hái non hoặc 0 nếu hái già. Khi sửa giao dịch, cập nhật cả hai qua add, take hoặc pay.
5. Trạm có mã 0, 1, 2, 3, 5. Trạm 5 gộp phân loại và đóng gói. Giữ chỉ số 4 cho tương thích. S.sites bằng 0 khi chưa xây, số dương là thời điểm xây xong, -1 là đã xây.
6. S.chapter là vị trí trong danh sách nhiệm vụ. completed kiểm tra, claim mới nhận thưởng. Khi thay thứ tự nhiệm vụ hãy cập nhật gates, travel và chuyển đổi bản lưu.
7. Bản V4 dùng khóa chefarm_longcoc_64, có đọc dự phòng chefarm_longcoc_53, chefarm_longcoc_42 và chefarm_longcoc_31. Phiên bản cấu trúc S.v hiện là 2. Khi thêm trường mới hãy cấp giá trị mặc định trong migrate trước nhánh trả về sớm hoặc bổ sung nhánh nâng phiên bản. Dùng dữ liệu thử, không commit bản lưu cá nhân.

## Ghi chú V4

- src/game/staff.js xử lý hợp đồng, tạm dừng, kiểm tra công việc và tài nguyên. Hai chỉ số 0 và 1 được giữ cho người hái và thợ xưởng của bản trước. Chỉ số 2 là người gieo và 3 là người tưới. Đơn vị thời gian là giây theo S.clock.
- src/ui/layout.js quản lý kéo thả, đổi chỗ và hoàn tác. S.positions lưu ánh xạ mã nhà sang mã ô. Không dùng vị trí 4 đã dành cho trạm cũ. Hai ô bổ sung là 15, 16. Mỗi hướng màn hình có một bộ tọa độ ở src/core/camera.js. Khi chỉnh vị trí, kiểm tra vùng chạm với luống, giếng, ao và vật cản.
- src/ui/shortcuts.js tạo dòng thao tác dưới tên công trình. Tên mở bảng chi tiết, nhãn tác vụ xử lý theo trạng thái hiện tại.
- tests/farm.mjs kiểm tra đổi chỗ, lưu và xoay, thuê bằng vàng và sản phẩm, tự động hóa, hết ca và nút chạy mẻ trên bản đồ. Chạy cùng npm run test:browser.

## Kiểm tra trước khi phát hành

- Chạy npm test và npm run test:browser. Bài trình duyệt dùng thao tác chạm cho gieo, tưới, hái. Các bước sau dùng API nội bộ trong trình duyệt, cấp gỗ thử và tăng đồng hồ mô phỏng để chạy nhanh.
- Thử trên thiết bị Android và iPhone thật, màn hình ngang và dọc. Kiểm tra phóng to, quét luống, hết nước, đầy kho, nhận thưởng và chuyển tab.
- Chạy thử trên địa chỉ staging, làm một mẻ chè, tải lại, kiểm tra số dư và hàng chờ. Kiểm tra cả bản lưu của bản phát hành trước nếu thay cấu trúc dữ liệu.
- Giữ lại index.html của bản trước. Nếu cần quay lại, đưa tệp cũ lên cùng đường dẫn. Việc quay lại mã không phục hồi dữ liệu đã ghi đè.

## Bàn giao vòng sau

Gửi lại ZIP source mới nhất hoặc cung cấp quyền đọc kho Git, tên nhánh và mã commit. Ghi rõ cách tái hiện, kết quả mong muốn, thiết bị và ảnh chụp lỗi. Không đưa token, mật khẩu hay tệp .env vào ZIP. Đề xuất tách dần các bảng trong ui/panels.js theo tính năng khi có nhiều dev sửa cùng lúc.
