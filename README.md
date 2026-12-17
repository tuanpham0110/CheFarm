# CHE FARM • Long Cốc

[Chơi ngay trên Vercel](https://che-farm-long-coc.vercel.app) · [Kết quả rà soát và kiểm thử](docs/REVIEW-4.1.md)

Bản 4.4.0 có hai cách chơi. Bản web kết nối các nông trại qua Hội làng Long Cốc, ghé vườn và chat. Mở `dist/index.html` để chơi riêng, kể cả khi không có mạng. Cả hai bản dùng Canvas 2D và giao diện tiếng Việt.

## Hướng dẫn chơi

- Nông trại mới có hướng dẫn 5 bước. Chạm ô sáng để gieo, tưới và hái búp. Vào **Nhiệm vụ** nhận thưởng từng nhiệm vụ, sau đó xây **Giàn phơi**, chạy một mẻ và thu chè héo. Chạm thẻ hướng dẫn để tìm đúng ô hoặc mở bảng cần dùng.
- Nhấn **×** để tắt. Vào **Thêm → Hướng dẫn chơi** để bật lại nếu chưa hoàn thành mẻ đầu. Bản lưu cũ giữ nguyên tiến độ và chỉ bật hướng dẫn khi bạn chọn.
- Mở cẩm nang từ **Thêm** hoặc **Nhiệm vụ** bất cứ lúc nào. Bản web có thêm hai mục về Hội làng, ghé vườn và chat.

## Đặt tên, ghé vườn và chat

- Nhập tên dài từ 1 đến 16 ký tự khi tạo nhân vật. Để đổi tên trong game, mở **Thêm** rồi chọn **Ghé vườn và đổi tên**. Bản lưu cũ được gán tên tạm và giữ nguyên tiến trình.
- Vườn mặc định riêng tư. Trên web, đánh dấu **Mở vườn cho khách và trò chuyện** khi tạo nhân vật, hoặc vào **Ghé vườn** và chọn **Mở vườn và bật chat**. Cả hai người cần mở vườn. Chọn một chủ vườn đang ở nhà, bấm **Ghé thăm** và chạm đất để đi lại. Khách chỉ xem, không tiêu tài nguyên hay tác động lên vườn của chủ.
- Nhấn **Chat** để trò chuyện cùng những người đang trong vườn. Nút **Ẩn** ẩn tin của người đó trên máy bạn đến khi tải lại. Bấm **Về nhà** để trở về. Muốn ngừng chia sẻ, vào **Ghé vườn** và chọn **Đóng vườn và tắt chat**.
- Tên hiển thị không phải tài khoản xác thực và có thể trùng nhau. Chỉ dùng biệt danh, tránh chia sẻ thông tin cá nhân. Khi mở vườn, người chơi khác thấy tên, ngoại hình, cấp, vị trí, hoạt động và cảnh nông trại. Chat hiển thị tối đa 30 tin gần nhất trong 10 phút. Máy chủ cập nhật sau khoảng 2–5 giây và ẩn vườn khi không có tín hiệu trong 35 giây.

## Hội làng Long Cốc

Hái chè bằng tay hoặc thuê người hái. Mở **Hội làng** cạnh thời tiết, chọn **Góp lượt hái**. Khi màn hình nằm ngang và thiếu chỗ, mở **Thêm** rồi chọn **Hội làng Long Cốc**. Chè vẫn ở trong kho. Mỗi nhà được tính tối đa 10 lượt mỗi ngày. Cả làng đạt 20 lượt thì từng nhà đã góp có thể nhận 50 vàng một lần trước 0 giờ Việt Nam. Bảng cập nhật sau mỗi 15 giây trong lúc mở.

Khi mất kết nối, tiếp tục chơi và bấm góp lại trong ngày. Máy chủ dùng số lượt cao nhất đã nhận của từng mã nông trại trong ngày để tránh tính trùng. Dữ liệu cá nhân của nông trại vẫn lưu ở trình duyệt. Máy chủ tin số lượt do game báo trong giới hạn trên, chưa có tài khoản hay cơ chế xác thực từng lần thu hoạch.

## Chơi bản 4

- Chạm **Trồng trọt** ở thanh dưới để chọn dụng cụ hoặc chạm vào nhân vật. Cột bên trái có **Nhiệm vụ**, **Thành tựu**, **Nhân công**, **Thông báo**, **Quà mỗi ngày**, **Tủ đồ** và **Doanh nghiệp**. Số trên nút **Nhân công** cho biết có bao nhiêu ca đang chạy.
- Kéo bản đồ để tìm suối ở phía trái luống chè. Chạm mặt nước hoặc ao bên dưới cầu để câu cá. Dùng **＋** và **−** để thu phóng. Nhấn **⌖** để xem toàn cảnh, nhấn lại để trở về luống chè.
- Mỗi ca 10 phút, không tự gia hạn. Người gieo nhận 24 vàng hoặc 1 cá, người tưới nhận 30 vàng hoặc 2 sữa, người hái nhận 45 vàng hoặc 3 trứng, thợ xưởng nhận 45 vàng hoặc 1 bánh trà. Thợ xưởng cần có xưởng đóng gói. Tạm dừng giữ thời gian còn lại.
- Mỗi ô gieo vẫn tốn 3 vàng. Người tưới dùng nước giếng. Người hái và thợ xưởng dừng khi ngăn ra đầy. Thời gian hợp đồng vẫn trôi khi chờ nguyên liệu và khi tính bù. Người chơi tự chọn loại chè, bán và giao đơn.
- Chạm hình nhà để xem chi tiết. Biểu tượng khóa đánh dấu các công trình cần làm nhiệm vụ trước khi xây. Phóng to để xem thêm thông tin trên biển tên. Các nhãn xanh cho phép thao tác nhanh.
- Chạm nút **Sắp xếp** có bốn mũi tên ở góc trên bên trái để kéo nhà, hoặc chạm nhà rồi chọn ô đích. Có 14 vị trí đã dùng và 2 ô trống. Thả lên một nhà khác để đổi chỗ. Chọn **Lưu** để ghi lại. Khi xoay màn hình, nhà đi theo mã ô, không theo tọa độ pixel.
- Thanh dưới có 8 mục, từ **Trồng trọt** đến **F&B**. Mở **Thêm** bằng nút ☰ để xem số búp tươi và gói chè trong kho, đọc hướng dẫn hoặc đổi tên.

## Chạy và sửa

Dùng Node.js 20 trở lên, khuyến nghị Node.js 22 hoặc 24. Mở terminal ở thư mục chứa package.json.

```sh
npm ci
npm run dev
```

Mở http://127.0.0.1:4173 rồi tải lại trang sau khi sửa trong `src/`. Khi thêm tệp JS mới, đăng ký trong `src/order.json` và khởi động lại máy chủ. Máy chủ dev nạp các tệp riêng để đặt breakpoint trong trình duyệt. Dừng bằng Ctrl+C trước khi chạy preview cùng cổng.

## Kiểm thử và xuất bản

```sh
npm test
npx playwright install chromium
npm run test:browser
npm run test:online
npm run preview
```

- `npm test` dựng game, kiểm tra tệp HTML, danh sách nguồn và máy chủ preview.
- `npm run test:browser` thử trên Chromium ở ba chế độ dev, dist và file. Có thể đặt biến môi trường CHROME_PATH trỏ tới Chromium sẵn có thay cho bước cài trình duyệt.
- `npm run build` tạo lại `dist/index.html` bằng Node.js thuần. Khi chỉ build, không cần cài gói npm.
- `npm run preview` phục vụ riêng bản dist trên http://127.0.0.1:4173.
- `npm run format` chuẩn hóa mã nguồn bằng Prettier.

## Triển khai trên Vercel

Dự án `pham-duc-tuan/che-farm-long-coc` dùng `vercel.json` ở thư mục gốc. Chạy `npm test` và `vercel deploy --prod` trong thư mục đã liên kết. Vercel chạy `npm run build:vercel` và xuất bản `dist/index.html` cùng hàm `api/village.js`. Khi chuyển máy, dùng `vercel link --project che-farm-long-coc --scope pham-duc-tuan` trước khi triển khai. Không đưa `.env.local` hoặc `.vercel/` vào Git.

Hội làng, ghé vườn và chat trên Vercel dùng chung máy chủ D1 với [trang Sites](https://che-farm-long-coc.kh-ng-gian-l-4301.chatgpt.site) qua `api/village.js` và `api/garden.js`. Giữ trang Sites hoạt động khi còn sử dụng các API này. Tiến trình cá nhân lưu theo địa chỉ web nên người chơi đang dùng bản cũ có thể tiếp tục tại đó. Bản HTML mở trực tiếp từ máy được tạo bằng `npm run build` và không có kết nối cộng đồng.

Chạy `node scripts/branding.mjs` sau khi build để tạo lại biểu tượng và ảnh chia sẻ từ mã vẽ nhân vật và đồi chè của game. Cần Playwright và Chromium như phần kiểm thử. Build Vercel sao chép hai ảnh PNG vào dist.

## Kiểm thử và triển khai Hội làng

Dùng Node.js 22.13 trở lên cho các lệnh online. `npm run preview:online` chạy Worker với SQLite tạm thời trên http://127.0.0.1:4174. Dùng hai hồ sơ trình duyệt riêng để chơi thử. Khi tắt máy chủ thử nghiệm, số liệu cộng đồng thử nghiệm sẽ mất. `npm run test:online` tự thử đóng góp từ hai trình duyệt, gửi lại khi mất mạng, nhận quà, xử lý hai tab và khôi phục bản lưu.

Từ thư mục gốc chạy `npm run build:online` để cập nhật `sites/che-farm-long-coc/game.html` và dựng Worker. Xuất bản thư mục dự án Sites này với binding D1 tên DB và các migration trong `drizzle/`. Không sửa trực tiếp tệp HTML sinh ra. Xem [ghi chú bàn giao](docs/HANDOFF.md).

## Triển khai bản chơi riêng trên hosting tĩnh

Đưa **nội dung bên trong dist** lên thư mục web công khai của hosting tĩnh. Trang gốc phải có index.html. Nếu dùng gói CHE-FARM-V4-Deploy.zip, giải nén sẽ có sẵn index.html ở cấp đầu tiên. Không tải cả thư mục source lên web.

Với hosting lấy mã từ Git, đặt thư mục gốc là thư mục chứa package.json, lệnh build là `npm run build`, thư mục xuất là `dist`. Có sẵn netlify.toml. Với GitHub Actions, quy trình kiểm thử xuất artifact che-farm-web, không tự công bố trang web.

Dùng HTTPS, phục vụ HTML với UTF-8 và cho phép trình duyệt kiểm tra phiên bản mới của index.html. Bản này có mã JavaScript và CSS nhúng cùng các thuộc tính onclick. Nếu hosting chặn mã nội tuyến bằng CSP, cần tách mã sự kiện trước khi bật chính sách đó. Không dùng máy chủ dev làm máy chủ công khai.

## Bản lưu và phạm vi

- Tiến trình nằm trong localStorage của từng trình duyệt. Giữ cùng giao thức, tên miền và cổng để tiếp tục đọc bản lưu. Bản chơi bằng file trên máy không tự chuyển sang địa chỉ web mới. Khi tab khác ghi bản lưu mới, tab cũ sẽ dừng và cho phép tải lại.
- Tính bù tối đa 4 giờ cho đồng hồ mô phỏng. Nhân vật tiếp tục hàng việc sau khi mở lại game. Việc đi bộ và động tác cần khung hình đang chạy.
- Hàng xóm, khách mua và đơn hàng được mô phỏng. Người chơi thật cùng góp sức trong Hội làng trên bản web. Nông trại riêng chưa đồng bộ giữa các thiết bị.

Xem [Hướng dẫn bàn giao](docs/HANDOFF.md) để chia việc, thay đổi dữ liệu và kiểm tra bản phát hành. Xem [Ghi chú tài nguyên](docs/ASSETS.md) về phông chữ.
