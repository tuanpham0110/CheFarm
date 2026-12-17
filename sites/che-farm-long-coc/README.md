# CHE FARM • Long Cốc

Bản triển khai sử dụng Cloudflare Worker với D1 (DB). Mỗi mã nông trại ngẫu nhiên được tính tối đa 10 lượt hái trong ngày. Những lượt cũ được dọn khi có đóng góp ngày mới.

Khi người chơi bật mở vườn, `/api/garden` nhận trạng thái công khai và chat. Mã công khai được băm từ khóa riêng của từng trình duyệt. Danh sách chỉ hiện chủ vườn đang ở nhà, cập nhật trong 35 giây gần nhất. Tin nhắn hiển thị trong 10 phút, tối đa 30 tin mỗi phòng. Dữ liệu cũ được dọn định kỳ khi có truy cập.

Từ dự án CheFarm chính chạy `npm run build:online` để cập nhật game.html từ src. Trong thư mục Sites, chạy `npm run build` và `npm run validate` để dựng lại Worker từ game.html, worker/index.js và worker/social.js. Giữ nguyên tệp SQL trong drizzle và thêm migration mới khi đổi cấu trúc dữ liệu.
