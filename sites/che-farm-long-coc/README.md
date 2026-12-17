# CHE FARM • Long Cốc

Bản triển khai sử dụng Cloudflare Worker với D1 (DB). Game chơi trên trình duyệt, máy chủ chỉ nhận và cộng lượt hái theo ngày Việt Nam. Mỗi mã nông trại ngẫu nhiên được tính tối đa 10 lượt trong ngày. Những lượt cũ được dọn khi có đóng góp ngày mới.

Từ dự án CheFarm chính chạy `npm run build:online` để cập nhật game.html từ src. Trong thư mục Sites, chạy `npm run build` và `npm run validate` để dựng lại Worker từ game.html và worker/index.js. Giữ nguyên tệp SQL trong drizzle và thêm migration mới khi đổi cấu trúc dữ liệu.
