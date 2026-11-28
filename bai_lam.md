# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 01
- **Họ tên:** Hoàng Văn Chung
- **Lớp:** CNTT1
- **Link repository:** https://github.com/chunghoang123/on-tap-FE
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** 12fba5a P2: hoan thanh them sua xoa san pham qua API
- **Phiên bản Node.js (gõ `node -v`):** v24.18.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API mock ở chế độ chậm bằng lệnh: npm run api:cham (các request GET /api/products có từ khoá bắt đầu bằng "ban" sẽ trễ 2,5 giây; các request khác chỉ trễ 0,1 giây), và sử dụng hook trong src/ai/useProductSearch_ai.js cho trang danh sách.
2. Mở trang /products, tại ô tìm kiếm (search-input) gõ từ khoá "ban" rồi ngừng gõ 400 ms để ứng dụng gửi request thứ nhất: GET /api/products?q=ban&page=1 (request này mất 2,5 giây).
3. Ngay khi request "ban" đang trong trạng thái chờ (pending), xoá ô tìm kiếm và gõ ngay từ khoá "chuot" rồi ngừng gõ 400 ms để ứng dụng gửi request thứ hai: GET /api/products?q=chuot&page=1 (request này chỉ mất 0,1 giây).
4. Quan sát danh sách sản phẩm ngay khi request "chuot" vừa trả về và sau khi đủ 2,5 giây kể từ lúc gửi request "ban".
```

Kết quả hiển thị:

```text
Sau khoảng 0,1 giây kể từ khi gửi request thứ hai ("chuot"), bảng hiển thị đúng các sản phẩm chuột. Tuy nhiên, khoảng 1,5 - 2 giây sau, khi request thứ nhất ("ban") hoàn tất muộn và trả về, bảng sản phẩm bị ghi đè lại thành danh sách các sản phẩm "Bàn phím..." và "Bàn làm việc..." (48 sản phẩm, 5 trang), trong khi ô tìm kiếm và URL vẫn đang hiển thị từ khoá "chuot".
```

Kết quả đúng:

```text
Khi tham số tìm kiếm đã đổi sang "chuot", request cũ với từ khoá "ban" phải bị huỷ. Bảng sản phẩm và thông tin phân trang phải luôn giữ đúng danh sách sản phẩm khớp với từ khoá mới nhất trên ô tìm kiếm và URL là "chuot" (24 sản phẩm chuột, 3 trang).
```

#### b) Vì sao hook hiển thị sai

Hook `useProductSearch_ai.js` không có hàm cleanup trong `useEffect` và không dùng `AbortController` để huỷ request cũ khi các tham số (`params.q`, `params.category`, `params.status`, `params.page`) thay đổi. Khi mạng chậm hoặc độ trễ giữa các request không đồng đều, xảy ra lỗi **Race Condition**: request cũ (`q=ban`, trễ 2,5 giây) được gửi đi trước nhưng trả về sau request mới (`q=chuot`, trễ 0,1 giây), làm lệnh `setData` và `setTotal` của request cũ chạy sau và ghi đè lên dữ liệu đúng của request mới.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | "Cách sửa lỗi race condition và huỷ request axios cũ bằng AbortController trong custom hook useProductSearch khi tham số q, category, status, page thay đổi" | Tạo `const controller = new AbortController()` trong `useEffect`, truyền `signal: controller.signal` vào `api.get('/products', { params, signal: controller.signal })`, và gọi `controller.abort()` trong hàm cleanup của `useEffect` (`src/hooks/useProductSearch.js`). | **Sửa** | Ý tưởng dùng `AbortController` của AI là đúng, nhưng đoạn mã AI gợi ý ban đầu vẫn gọi `setError(err.message)` và `setLoading(false)` trong `catch`/`finally` cả khi request bị abort, làm nhấp nháy trạng thái loading và báo lỗi `"canceled"` khi gõ nhanh. Em đã sửa lại bằng cách kiểm tra `axios.isCancel(err)` và `controller.signal.aborted` để bỏ qua lỗi do chính mình huỷ và lấy thông báo lỗi từ `err.response?.data?.message`. | Chạy `npm run api:cham`, gõ `"ban"` (chờ 400ms để gửi request) rồi đổi nhanh sang `"chuot"`. Kiểm tra tab Network (F12) thấy request `q=ban` có trạng thái `(canceled)`, danh sách giữ đúng các sản phẩm `"Chuột..."`, không bị ghi đè sau 2,5 giây. |
| 2 | "Cách viết debounce 400ms cho ô tìm kiếm kết hợp đồng bộ hai chiều với URL bằng useSearchParams trong React Router v6" | Dùng `useState` lưu giá trị ô nhập `searchInput`, dùng `useEffect` với `setTimeout(..., 400)` để cập nhật `setSearchParams` và reset `page` về `1`; đồng thời thêm `useEffect` đồng bộ lại `searchInput` khi `searchParams.get('q')` trên URL thay đổi (`src/pages/ProductListPage.jsx`). | **Giữ** (và bổ sung xử lý biên) | Giải pháp tách state hiển thị tức thời trên ô input (`searchInput`) và tham số `urlQ` trên URL giúp người dùng gõ mượt mà, chỉ kích hoạt `useProductSearch` sau khi ngừng gõ 400ms và hỗ trợ đầy đủ nút Back/Forward của trình duyệt. Em bổ sung thêm `.trim()` để không gọi lại API nếu chỉ gõ thêm khoảng trắng. | Gõ liền `"ban"` vào `search-input`: tab Network chỉ gửi đúng 1 request `GET /api/products?q=ban&page=1` sau 400ms. Mở trực tiếp URL `/products?q=chuot&category=mouse&status=active&page=2` và bấm nút Back/Forward trên Chrome: các ô tìm kiếm, bộ lọc, số trang `"2 / 2"` và bảng sản phẩm cập nhật khớp 100% với URL. |
| 3 | "Gợi ý tối ưu hàm tìm kiếm và lọc danh sách sản phẩm trong ProductListPage" | AI gợi ý dùng `useMemo` để lọc lại mảng `data` ở phía client theo `q`, `category`, `status` và dùng `useRef` để lưu bộ đếm debounce (`src/pages/ProductListPage.jsx`). | **Loại bỏ** | Theo Mục 3.3 của đề bài chỉ dùng `useState`, `useEffect`, `useContext` và custom hook (không cần `useRef`, `useMemo`, `useCallback`), đồng thời việc tìm kiếm, lọc và phân trang phải thực hiện qua API `GET /api/products` trên tập 120 sản phẩm của server chứ không phải lọc mảng 10 sản phẩm đang hiển thị ở client. | Kiểm tra với `npm run api`: khi chọn danh mục `"Chuột"` (`category=mouse`), ứng dụng gọi API `GET /api/products?category=mouse&page=1&limit=10` và trả về đúng `total: 24` (`"1 / 3"` trang). |

## Ghi chú (không tính điểm)

Các trường hợp biên đã xử lý trong `src/pages/ProductListPage.jsx` và `src/hooks/useProductSearch.js`:
1. **Từ khoá tìm kiếm chỉ có khoảng trắng (ví dụ `"   "`):** Chuẩn hoá từ khoá bằng `.trim()` trước khi so sánh với tham số `q` hiện tại trên URL và trước khi đẩy lên URL / gọi API. Nếu người dùng chỉ nhập toàn khoảng trắng thì sau khi `.trim()` chuỗi vẫn là `""`, ứng dụng không gửi request API dư thừa và không ghi `q=%20%20` lên URL.
2. **Số trang trên URL âm, bằng 0 hoặc không phải số nguyên (ví dụ `/products?page=-3`, `/products?page=0`, `/products?page=abc`):** Kiểm tra tính hợp lệ của `page` đọc từ `searchParams` (`Number.isInteger(parsedPage) && parsedPage >= 1`). Nếu không hợp lệ, ứng dụng tự động dùng `currentPage = 1` để gọi API và dùng `setSearchParams(..., { replace: true })` để chuẩn hoá lại URL về `page=1`.
3. **Số trang trên URL vượt quá tổng số trang thực tế (ví dụ `/products?page=999` trong khi chỉ có 12 trang):** Sau khi API trả về `total`, ứng dụng tính `totalPages = Math.max(1, Math.ceil(total / 10))`. Nếu `total > 0` và `currentPage > totalPages`, ứng dụng tự động điều hướng (`replace: true`) về trang cuối hợp lệ (`page=totalPages`, ví dụ trang 12) để tải và hiển thị đúng danh sách sản phẩm của trang cuối thay vì hiển thị bảng rỗng ở trang 999.
