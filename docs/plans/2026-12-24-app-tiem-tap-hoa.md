# Plan: App tiệm tạp hoá

> **Cho agent thực hiện:** dùng skill `superpowers:executing-plans` hoặc `superpowers:subagent-driven-development`, làm lần lượt từng task, đánh dấu `- [ ]` khi xong.

**Mục tiêu:** Web app (PWA) bán hàng, quản lý kho và hoá đơn cho tiệm gia đình, khoảng 5 người dùng và 1000 sản phẩm.

**Kiến trúc:** Một container PocketBase vừa là API, vừa là database, vừa phục vụ giao diện Svelte đã build. Mọi thao tác đổi tồn đi qua API riêng viết bằng JS hooks, chạy trong transaction. Điện thoại tải toàn bộ danh sách hàng về, tìm kiếm và tra giá ngay trên máy.

**Yêu cầu gốc:** đã gộp vào mục "Ràng buộc chung" và từng task bên dưới.

## Không dùng Redis và những thứ tương tự

| Thứ | Vì sao không cần |
|---|---|
| Redis / cache | 1000 sản phẩm chỉ khoảng vài trăm KB, đã nằm sẵn trong điện thoại. SQLite đọc thẳng từ ổ đĩa của chính server |
| Hàng đợi, worker | Không có việc chạy nền nào ngoài sao lưu, PocketBase có cron sẵn |
| Postgres / MySQL | 5 người dùng, SQLite dư sức và chỉ là một thư mục để sao lưu |
| Elasticsearch, tìm kiếm server | Lọc 1000 dòng trên điện thoại là tức thì, và chạy được khi mất mạng |
| Nginx / Caddy | cloudflared trỏ thẳng vào PocketBase |

Chỉ xem lại nếu có nhiều cửa hàng hoặc hàng chục người bán cùng lúc.

## Phiên bản (tra ngày 2026-12-24)

| Thành phần | Bản | Ghi chú |
|---|---|---|
| PocketBase | 0.43.3 | **Repo GitHub đã đóng**, dừng ở 0.40.6. Tải từ `https://ganigeorgiev.com/meta/pocketbase/pocketbase/download/v0.43.3/<file>`, kiểm bằng `checksums.txt` cùng chỗ |
| pocketbase (JS SDK) | 0.29.0 | |
| svelte / vite / vite-plugin-svelte | 5.63.0 / 8.4.6 / 7.4.0 | |
| typescript / svelte-check | 7.1.2 / 4.8.2 | |
| tailwindcss, @tailwindcss/vite | 4.3.5 | |
| vite-plugin-pwa | 2.0.0 | hỗ trợ Vite 8 |
| barcode-detector | 3.2.6 | dùng `/ponyfill`, chạy bằng zxing-wasm |
| xlsx (SheetJS) | 0.20.3 | **Không cài từ npm** (npm kẹt ở 0.18.5). Cài `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` |
| vitest | 5.1.2 | |
| @playwright/test | 1.66.1 | kiểm tra bố cục ở nhiều cỡ màn hình, chỉ dùng khi dev |

## Ràng buộc chung

- Tiền: số nguyên VND. Số lượng: số lẻ, làm tròn 3 chữ số. Thành tiền = `Math.round(gia * so_luong)`.
- Giao diện tiếng Việt, chữ to (nền 18px, giá từ 40px), nút cao tối thiểu 48px, ít nút.
- Chạy trên cả Android và iPhone.
- Tồn chỉ đổi qua nhập, bán, huỷ, kiểm kho, bỏ hàng, trả hàng; lần nào cũng ghi `lich_su_kho`. Luôn đúng: `ton = tổng so_luong trong lich_su_kho`.
- Tồn là số tham khảo: giao diện ghi "Còn khoảng 5". Bán quá tồn chỉ hiện dòng nhắc nhỏ, không hộp thoại, không bắt xác nhận. Được âm.
- Mỗi sản phẩm một hạn dùng gần nhất, không theo lô.
- Không xoá hoá đơn. Sản phẩm chỉ ẩn (`dang_ban = false`), không có nút xoá.
- Mọi API dữ liệu yêu cầu đăng nhập. Không phân quyền giữa các tài khoản. Không commit mật khẩu, token, `pb_data`.
- Ngày tính theo giờ Việt Nam (UTC+7), không theo giờ server.

## Quy ước giao diện

- **Màu:** chính xanh lá `#15803d`, nền `#f8faf8`, chữ `#1c1917`; cảnh báo nền `#fef3c7` chữ `#92400e`; lỗi/huỷ `#b91c1c`. Khai báo một chỗ trong `app.css`. Tương phản chữ tối thiểu 4.5:1. Trạng thái luôn có chữ hoặc biểu tượng đi kèm, không chỉ dựa vào màu.
- **Phông chữ:** phông hệ thống, đủ dấu tiếng Việt và không phải tải thêm.
- **Skeleton:** chỉ hiện khi chưa có gì để xem. Đã có dữ liệu trong máy thì hiện ngay và cập nhật ngầm.
- **Thanh loading:** vạch mảnh trên cùng, chỉ hiện khi chờ quá 300ms để không nhấp nháy. Nút đang gửi thì khoá và quay.
- **Toast:** nằm trên thanh tab, không che nút chính. Thành công tự tắt sau 2,5 giây; lỗi ở lại tới khi bấm đóng. Chỉ báo thành công khi server đã xác nhận.
- **Mất mạng:** thanh báo cố định trên cùng, chiếm chỗ thật chứ không đè lên nội dung. Có mạng lại thì tự cập nhật và báo "Đã có mạng".
- **Refresh:** kéo xuống để tải lại, kèm nút tải lại (app cài trên iPhone không có sẵn kéo để tải). Tự cập nhật khi quay lại app.
- **Trạng thái trống và lỗi:** luôn có câu giải thích và một nút để làm tiếp.

## Hiệu năng

| Việc | Cách làm | Mức phải đạt |
|---|---|---|
| Mở app | Danh sách hàng lưu trong IndexedDB, hiện trước rồi cập nhật ngầm | JS tải lần đầu ≤ 120KB nén; trang Quản lý, SheetJS, bộ quét tải riêng khi cần |
| Cập nhật hàng | Chỉ tải hàng có `updated` mới hơn lần trước. Nút tải lại thì tải hết | Thường chỉ vài dòng |
| Tìm và lọc hàng | Tính trên máy, chuẩn hoá bỏ dấu sẵn khi nạp | ≤ 50ms với 1000 hàng, CPU giả lập chậm 4 lần |
| Danh sách hàng | Lướt tới đâu vẽ tới đó, mỗi lần 40 dòng; ảnh nhỏ 200px, tải khi sắp hiện | Lướt không khựng |
| Hoá đơn | Lướt tới đâu tải tới đó, mỗi lần 30 đơn, theo mốc `(thoi_gian, id)` | Có đơn mới chen vào cũng không lặp, không sót |
| Bảng ở trang Quản lý | Phân trang có số, 50 dòng | |
| Truy vấn server | Index ở mục Dữ liệu | Thống kê một tháng ≤ 500ms trên máy dev với 50.000 hoá đơn mẫu; đo lại trên máy Dell |

## Những gì đã thử trên PocketBase 0.43.3

Thử bằng bản nháp trong thư mục tạm, không nằm trong dự án:

- 20 request bán gửi cùng lúc với cùng khoá: ra đúng 1 hoá đơn, tồn trừ 1 lần, tồn âm được.
- Một dòng hàng lỗi: cả đơn bị huỷ, tồn không đổi.
- API rule chặn được sửa `ton` trực tiếp khi cập nhật (kể cả kiểu `ton+`), vẫn sửa được giá.
- Token 1 năm và đăng nhập bằng username chạy đúng.
- Rate limit tách riêng theo `CF-Connecting-IP`.
- Chặn `/_/` bằng hook khi request có header Cloudflare: chặn được cả `/%5f/` và `/x/../_/`; vào trực tiếp vẫn bình thường.

Chưa thử: quét camera trên điện thoại thật, Docker, tunnel thật, chặn `ton` lúc tạo mới.

## Cấu trúc thư mục

```
backend/
  pb_migrations/1_khoi_tao.js     schema, rule, settings
  pb_hooks/bao_ve.pb.js           chặn trang quản trị qua tunnel
  pb_hooks/tiem.pb.js             khai báo API /api/tiem/*
  pb_hooks/lib/kho.js             nghiệp vụ kho (nhập, kiểm, bán, huỷ, import)
  pb_hooks/lib/don_nhap.js        lưu, mở, xoá đơn nháp
  pb_hooks/lib/thong_ke.js        câu SQL thống kê
  tests/                          vitest, chạy PocketBase thật
web/src/
  lib/api.ts                      SDK, đăng nhập, gọi /api/tiem/*
  lib/kho_may.ts                  đọc/ghi IndexedDB
  lib/hang.svelte.ts              danh sách hàng, lưu máy, tìm kiếm, lọc
  lib/mang.svelte.ts              trạng thái mạng
  lib/toast.svelte.ts             thông báo
  chung/                          Toast, Skeleton, ThanhTai, ThanhMang, CuonThem, KeoTaiLai, BoLoc, HopThoai
  lib/gio.svelte.ts               giỏ hàng và khoá chống trùng
  lib/quet.ts, may_quet.ts        camera; máy quét dạng bàn phím
  lib/tien.ts, barcode.ts, anh.ts, excel.ts
  man/                            BanHang, HangHoa, HoaDon, DangNhap, quan_ly/*
web/e2e/                          Playwright: bố cục, luồng chính
scripts/tao-du-lieu-mau.mjs       1000 hàng, 50.000 hoá đơn để đo tốc độ
scripts/tai-pocketbase.mjs        tải bản đúng hệ điều hành, kiểm sha256
Dockerfile, compose.yml, .env.example, .github/workflows/image.yml
```

## Dữ liệu

| Bảng | Trường |
|---|---|
| `users` | `username` (duy nhất, dùng để đăng nhập), `name` (tên hiện trên hoá đơn); email không bắt buộc |
| `san_pham` | `ten`*, `barcode`, `gia_ban`*, `gia_nhap`, `don_vi`*, `ton`, `muc_sap_het`, `nhom`, `vi_tri`, `han_dung`, `hinh`, `dang_ban` |
| `hoa_don` | `ma` (duy nhất), `thoi_gian`, `nguoi_ban`, `tong_tien`, `trang_thai`: `hoan_tat`/`da_huy`, `khoa` (duy nhất) |
| `hoa_don_chi_tiet` | `hoa_don`, `san_pham`, `ten`, `gia`, `so_luong`, `thanh_tien` |
| `lich_su_kho` | `san_pham`, `loai`: `nhap`/`ban`/`huy`/`kiem_kho`/`bo_hang`/`tra_hang`, `so_luong` (có dấu, được bằng 0 khi bỏ/trả mà không đếm), `thoi_gian`, `nguoi_lam`, `hoa_don`, `khoa` |
| `don_nhap` | `khoa` (duy nhất), `ten_goi` (ví dụ "Cô Ba"), `dong` (json), `nguoi_tao`, `nguoi_giu`, `phien` (số nguyên) |

- Bảng nào cũng khai báo `created` và `updated` (autodate) trong migration, PocketBase không tự thêm. Cập nhật từng phần dựa vào `updated`.
- Index để truy vấn nhanh: `san_pham(updated)`, `hoa_don(thoi_gian, id)`, `hoa_don_chi_tiet(hoa_don)`, `hoa_don_chi_tiet(san_pham)`, `lich_su_kho(san_pham, thoi_gian)`.

- Index duy nhất có điều kiện: `san_pham.barcode` và `lich_su_kho.khoa`, đều `WHERE ... != ''`.
- Trường number `required` của PocketBase không nhận số 0. Chỉ đặt cho `gia_ban`; không đặt cho `gia` trong chi tiết vì có thể bán tặng 0đ.
- Rule: `san_pham` người đăng nhập được xem/thêm/sửa nhưng `@request.body.ton:isset = false`, xoá = null. `hoa_don`, `hoa_don_chi_tiet`, `lich_su_kho`, `don_nhap` chỉ được xem, ghi hoàn toàn qua API riêng. `users`: không thêm/sửa/xoá qua web (rule = null), tạo và đặt lại mật khẩu ở `/_/`; người đăng nhập xem được tên nhau (để hiện người bán, lọc hoá đơn, biết ai đang mở đơn nháp).

## API riêng (đều cần đăng nhập)

| API | Gửi | Trả |
|---|---|---|
| `POST /api/tiem/nhap` | `{khoa, san_pham, so_luong, han_dung?}` (> 0) | `{ton, han_dung}` |
| `POST /api/tiem/xu-ly-han` | `{khoa, san_pham, cach: "bo_hang"\|"tra_hang", so_luong, han_moi}`; số lượng ≥ 0, `han_moi` rỗng là chưa có hạn | `{ton, han_dung}` |
| `POST /api/tiem/kiem-kho` | `{khoa, san_pham, dem_duoc}` (≥ 0) | `{ton, lech}` |
| `POST /api/tiem/ban` | `{khoa, dong: [{san_pham, so_luong, gia}], don_nhap?: {id, phien}}` | `{id, ma, tong_tien}`; phiên nháp cũ: 409 |
| `POST /api/tiem/don-nhap` | `{khoa, ten_goi, dong, id?, phien?}` | `{id, phien}`; phiên cũ: 409 |
| `POST /api/tiem/don-nhap/{id}/mo` | `{lay_lai?: boolean}` | `{id, phien, ten_goi, dong}`; máy khác đang mở: 409 |
| `POST /api/tiem/don-nhap/{id}/xoa` | `{phien}` | `{id}`; phiên cũ: 409 |
| `POST /api/tiem/huy/{id}` | không | `{id}`; đã huỷ rồi: 400 |
| `POST /api/tiem/import` | `{khoa, dong: DongHang[]}` | `{them, cap_nhat}` |
| `GET /api/tiem/thong-ke?tu=&den=` | ngày `YYYY-MM-DD` | xem Task 9 |

`khoa` do điện thoại tạo khi bắt đầu thao tác và giữ nguyên khi gửi lại. Server thấy khoá đã có thì trả kết quả cũ. Nhập hàng và import cũng cần khoá, vì gửi lại sẽ cộng tồn 2 lần.

## Dễ hỏng ngoài thực tế (Review Focus)

1. **Bấm Tạo hoá đơn rồi rớt mạng, không biết đã lưu chưa.** Giữ giỏ và khoá trong máy, bấm lại ra cùng một đơn. (Task 6)
2. **Quét trúng hàng đang ẩn.** Báo "Hàng này đang ẩn" kèm nút bán lại, không mở form thêm mới rồi báo trùng barcode. (Task 5)
3. **Cùng mã 12 số (UPC-A) mà máy khác đọc thành 13 số có số 0 đầu.** Phải ra cùng sản phẩm. (Task 5)
4. **Nhập số kiểu Việt: `1,5` ký, `15.000` đồng.** Hiểu đúng 1.5 và 15000. (Task 4)
5. **Excel đổi barcode thành số hoặc `8.93E+12`.** Lấy đủ chữ số, ô không cứu được thì báo lỗi dòng. (Task 8)
6. **Mẹ vừa đổi giá, máy ba còn giá cũ.** Cập nhật hàng khi mở app, khi quay lại app và khi bắt đầu đơn mới; mở đơn nháp mà giá đã đổi thì hỏi dùng giá nào. (Task 6, 6B)
7. **Nhập lô mới khi trên kệ còn hàng cũ gần hết hạn.** Không tự ghi đè hạn cũ, phải hỏi, nếu không mẹ sẽ không được nhắc bỏ hàng cũ. (Task 4)
8. **Ba và mẹ cùng mở một đơn nháp, bán hai lần.** Chỉ máy mở sau cùng bán được, máy kia được báo rõ. (Task 6B)
9. **Tên hàng rất dài, tiền chục triệu, máy đặt chữ cỡ lớn.** Chữ xuống dòng hoặc rút gọn, không tràn, không đè. (Task 2B)

---

## Bước 1: Khung dự án, database, đăng nhập

### Task 1: Backend và schema

**Files:** `scripts/tai-pocketbase.mjs`, `backend/pb_migrations/1_khoi_tao.js`, `backend/pb_hooks/bao_ve.pb.js`, `backend/tests/{may_chu.ts,bao_ve.test.ts}`, `package.json`, `.gitignore`

**Cung cấp:** `khoiDong(): Promise<{url, dangNhap(username), dung()}>` trong `may_chu.ts`: chạy PocketBase với thư mục tạm và cổng trống riêng cho mỗi file test, để các file chạy song song.

- [ ] `.gitignore`: `node_modules`, `dist`, `pb_data`, `.pb`, `.env`, `.codegraph`, `*.xlsx`, `*.xls` (repo public, không để lọt file giá của tiệm). File mẫu import do app tự tạo, không commit.
- [ ] Script tải PocketBase vào `.pb/`, sai sha256 thì dừng.
- [ ] Viết test: chưa đăng nhập gọi API riêng ra 401, xem `san_pham` ra danh sách rỗng; tạo hoặc sửa sản phẩm có `ton`, `ton+`, `ton-` đều bị từ chối và tồn không đổi; không tạo hay sửa được tài khoản qua web; trùng barcode bị từ chối, hai sản phẩm không barcode thì được.
- [ ] Viết test bảo vệ: có header `CF-Connecting-IP` thì `/_/`, `/%5f/`, `/x/../_/` và đăng nhập `_superusers` ra 404; không có header thì `/_/` ra 200; đăng nhập sai lần 6 trong 60 giây ra 429, IP khác không bị ảnh hưởng.
- [ ] Viết migration: schema, rule như trên; token 31536000 giây; `trustedProxy.headers = ["CF-Connecting-IP"]`; rate limit `users:authWithPassword` 5 lần/60 giây; sao lưu mỗi ngày 2 giờ sáng giờ VN (cron UTC `0 19 * * *`), giữ 14 bản.
- [ ] Viết `bao_ve.pb.js`: middleware ưu tiên `-1014` (sau bước nạp token), request có header Cloudflare mà vào `/_/`, đường dẫn chứa `_superusers`, hoặc mang token superuser thì trả 404.
- [ ] Chạy `npm test -w backend`, tất cả đạt. Commit.

Không chặn `/_/` bằng luật đường dẫn của cloudflared: cách so khớp đường dẫn ở đó đang thay đổi ([thông báo của Cloudflare](https://developers.cloudflare.com/changelog/post/2026-10-22-cloudflared-path-normalization/)), chặn trong app thì test được.

### Task 2: Giao diện, đăng nhập, 3 tab

**Files:** `web/` (khung Vite), `web/src/{App.svelte,app.css}`, `lib/api.ts`, `man/DangNhap.svelte`

**Cung cấp:** `pb`, `goi<T>(duong, body)`, `giuDangNhap()`, `taoKhoa(): string`

- [ ] Test `giuDangNhap()`: server trả 401 thì đăng xuất; mất mạng hoặc 5xx thì giữ nguyên đăng nhập; thành công thì lưu token mới.
- [ ] `taoKhoa()` dùng `crypto.getRandomValues`, vì `randomUUID` không chạy khi mở qua `http://` trong mạng nhà.
- [ ] Bố cục 3 tab dưới đáy (Bán hàng, Hàng hoá, Hoá đơn), chừa vùng tai thỏ và thanh vuốt iPhone. Điều hướng bằng hash để nút Back của Android hoạt động. Nút "Quản lý" nhỏ ở góc trên, ai cũng mở được, không chen vào 3 tab ba mẹ dùng hằng ngày.
- [ ] Vite dev chuyển tiếp `/api` về PocketBase, mở `--host`.
- [ ] Kiểm tra: `npm run check`, `npm run build` sạch; đăng nhập được từ điện thoại cùng Wi-Fi. Commit.

### Task 2B: Bộ thành phần giao diện chung

**Files:** `web/src/chung/*`, `lib/{toast,mang}.svelte.ts`, `lib/kho_may.ts`, `web/e2e/bo_cuc.spec.ts`

**Cung cấp:** `toast.thanhCong(chu)`, `toast.loi(chu)`; `mang.coMang`; `khoMay.doc<T>(khoa)`, `khoMay.ghi(khoa, giaTri)`; `<CuonThem taiThem conNua loi>`, `<KeoTaiLai onTaiLai>`, `<BoLoc>`, `<HopThoai>`

- [ ] Test `mang`: gọi API lỗi mạng thì chuyển mất mạng dù `navigator.onLine` vẫn true (Wi-Fi có nhưng internet rớt); gọi thành công thì chuyển có mạng.
- [ ] Test `CuonThem`: chạm đáy nhiều lần chỉ tải một lần; lỗi thì dừng và hiện nút "Thử lại", không gọi liên tục.
- [ ] Test `khoMay`: ghi rồi đọc lại đúng; IndexedDB không mở được thì app vẫn chạy bằng dữ liệu từ mạng.
- [ ] Viết các thành phần theo mục "Quy ước giao diện".
- [ ] Test bố cục bằng Playwright, chạy cả Chromium và WebKit: 360×640, 390×844, 768×1024, 1366×768, thêm một lượt cỡ chữ 130%; dữ liệu gồm tên 80 ký tự và tiền 99.999.999đ. Đạt khi không có cuộn ngang, thanh tab và toast không che nút chính hay dòng cuối. Mỗi màn hình mới ở các task sau đều thêm vào test này. Commit.

## Bước 2: Hàng hoá

### Task 3: API nhập, kiểm kho, xử lý hàng hết hạn

**Files:** `backend/pb_hooks/lib/kho.js`, `tiem.pb.js`, `backend/tests/kho.test.ts`

**Cung cấp:** `doiTon(tx, {sanPham, loai, soLuong, nguoi, hoaDon, khoa})` là chỗ duy nhất ghi `ton`; `nhap(...)`, `kiemKho(...)`, `xuLyHan(...)`

- [ ] Test: nhập 10 rồi 2.5 ra tồn 12.5; kiểm kho đếm 8 ra lệch -4.5; gửi lại cùng khoá không cộng thêm; nhập số lượng 0, âm, chữ bị từ chối; nhập có `han_dung` thì hạn đổi, không gửi thì giữ hạn cũ; bỏ 3 thì tồn giảm 3, có lịch sử `bo_hang` và hạn thành `han_moi`; bỏ với số lượng 0 vẫn ghi lịch sử; `0.1 + 0.2` ra tồn 0.3; tổng lịch sử luôn bằng tồn.
- [ ] Viết code. Trong transaction chỉ dùng `tx`, không dùng `$app` (tài liệu PocketBase cảnh báo deadlock). Hàm dùng chung phải `require` bên trong handler. Commit.

### Task 4: Màn hình Hàng hoá

**Files:** `lib/hang.svelte.ts`, `lib/tien.ts`, `lib/anh.ts`, `man/HangHoa.svelte`, `man/FormHang.svelte`, `man/NhapHang.svelte`, `man/KiemKho.svelte`, `man/HanDung.svelte`, `lib/han.ts`

**Cung cấp:** `hang.tai()`, `hang.tim(chu): SanPham[]`, `hang.theoBarcode(ma)`, `docSo(chu)`, `docTien(chu)`, `hienTien(n)`, `thuNho(file): Promise<Blob>`

- [ ] Test: `tim("mi hao hao")` ra "Mì Hảo Hảo", `"duong"` ra "Đường"; `docSo("1,5")` = 1.5; `docTien("15.000")` = 15000; `hienTien(15000)` = "15.000đ".
- [ ] Test đồng bộ: lần đầu tải hết; lần sau chỉ tải `updated >=` mốc cũ và gộp theo id; hàng vừa ẩn thì mất khỏi màn hình bán; mốc chỉ tiến lên khi đã lưu xong.
- [ ] `hang` hiện bản lưu trong IndexedDB trước rồi cập nhật ngầm.
- [ ] Bộ lọc hàng: nút chọn nhanh Tất cả, Sắp hết, Gần hết hạn, Đang ẩn; chọn nhóm; sắp xếp theo tên, giá, tồn. Hiện số kết quả và nút Xoá lọc. Quay lại từ chi tiết thì giữ nguyên bộ lọc và vị trí cuộn. Test hàm lọc khi kết hợp nhiều điều kiện
- [ ] Form: 3 ô bắt buộc nằm trên, còn lại trong "Thêm chi tiết". Ô số lượng ban đầu gọi API nhập sau khi tạo; nếu bước nhập lỗi thì báo "Đã lưu hàng, chưa nhập được số lượng" kèm nút thử lại.
- [ ] Ảnh: nút "Chụp ảnh" mở thẳng camera sau, thêm nút "Chọn từ máy"; thu về cạnh dài 800px, JPEG 0.8. Hàng cũ chưa có ảnh thì chụp thêm được ngay ở màn nhập hàng. Lưu thông tin trước, tải ảnh sau; ảnh lỗi thì hàng vẫn được lưu và có nút thử lại.
- [ ] Màn Nhập hàng: ảnh, tên, giá hiện sẵn; nhập số lượng và hạn dùng (không bắt buộc, chọn ngày hoặc gõ `250327`). Hàng đang có hạn cũ khác hạn mới thì hỏi "Hàng cũ còn trên kệ không?": còn thì giữ hạn gần hơn, hết thì dùng hạn mới. Test phần chọn hạn và đọc ngày gõ tắt.
- [ ] Màn "Hạn dùng" cho mẹ, mở từ nút to đầu tab Hàng hoá, tab có số đếm hàng quá hạn và còn ≤ 30 ngày. Chia nhóm Quá hạn, Trong 7 ngày, Trong 30 ngày, Trong 60 ngày, gần nhất trước; mỗi dòng có ảnh, tên, vị trí, "còn 5 ngày". Chạy từ dữ liệu trong máy nên mất mạng vẫn xem được.
- [ ] Mỗi dòng có nút "Đã bỏ" và "Đã trả lại": nhập số lượng nếu biết, chọn hạn của hàng còn lại hoặc "Hết hàng". Test chia nhóm theo ngày VN, hạn đúng hôm nay tính là chưa quá hạn. Trang chi tiết có lịch sử kho.
- [ ] Kiểm tra tay trên điện thoại: thêm, chụp ảnh, nhập, kiểm, bỏ hàng; tồn, hạn và lịch sử khớp. Commit.

## Bước 3: Quét barcode

### Task 5: Camera và máy quét

**Files:** `lib/quet.ts`, `lib/may_quet.ts`, `lib/barcode.ts`, `man/KhungQuet.svelte`

**Cung cấp:** `chuanHoa(ma): string`, `KhungQuet` với `onMa(ma)`, `ngheMayQuet(onMa): () => void`

- [ ] Test `chuanHoa`: bỏ khoảng trắng; 12 chữ số thành 13 bằng số 0 đầu; giữ nguyên số 0 đầu có sẵn. Dùng ở cả lưu, tìm và import.
- [ ] Test `ngheMayQuet`: chuỗi phím nhanh kết thúc bằng Enter là một mã; gõ tay chậm thì không; đang ở ô nhập liệu thì không cướp phím.
- [ ] Dùng `BarcodeDetector` có sẵn nếu hỗ trợ EAN-13, không thì `barcode-detector/ponyfill`. File wasm phải đóng gói cùng app, không để thư viện tải từ CDN.
- [ ] Định dạng: EAN-13, EAN-8, UPC-A, UPC-E, Code 128. Quét được thì rung/kêu, tắt camera khi rời màn hình.
- [ ] Quét nhanh: camera sau 1280×720, chỉ xét vùng khung ngắm, tối đa 15 lần/giây và không chồng lượt; nạp sẵn bộ quét khi rảnh ở tab Bán hàng; có nút đèn nếu máy hỗ trợ. Mục tiêu dưới 1 giây từ lúc đưa mã vào khung, đo trên điện thoại thật.
- [ ] Quét liên tục khi bán: camera vẫn mở, mỗi mã thêm vào giỏ và hiện tên, giá to. Cùng một mã trong 1,5 giây chỉ tính một lần; quét lại sau đó thì cộng số lượng. Test phần chống lặp.
- [ ] Từ chối quyền camera thì hiện hướng dẫn và ô gõ mã.
- [ ] Nút to "Quét nhập hàng" ở tab Hàng hoá:
  1. Mã đã có: hiện ảnh, tên, giá có sẵn, chỉ cần bấm số lượng và hạn dùng.
  2. Mã lạ: mở form tạo mới đã điền mã, chụp ảnh, nhập tên, giá, đơn vị, số lượng, hạn dùng trên cùng một màn.
  3. Hàng đang ẩn: hỏi bán lại.
  4. Lưu xong: toast "Đã nhập 24 Mì Hảo Hảo" rồi tự quay lại camera để quét món kế tiếp.
- [ ] Playwright chạy đủ 4 trường hợp trên với mã giả lập, thêm vào test bố cục.
- [ ] Kiểm tra trên **điện thoại thật**, cả Android và iPhone nếu mượn được, qua `cloudflared tunnel --url` (máy dev chưa cài cloudflared). Commit.

## Bước 4: Bán hàng

### Task 6: API bán, huỷ và màn hình Bán hàng

**Files:** `lib/kho.js` (thêm `ban`, `huy`), `backend/tests/ban.test.ts`, `lib/gio.svelte.ts`, `man/BanHang.svelte`

- [ ] Test bán: 2.5 × 15000 ra 37500; server bỏ qua tổng tiền client gửi; tồn 1 bán 3 còn -2; 20 request cùng khoá ra 1 đơn; một dòng sai thì không có gì được lưu; giỏ rỗng, số lượng ≤ 0, giá âm hoặc lẻ bị từ chối; hai dòng cùng sản phẩm trừ đủ cả hai.
- [ ] Test huỷ: huỷ được đơn do người khác bán; tồn cộng lại đủ, có lịch sử `huy`; huỷ 5 lần cùng lúc chỉ một lần thành công; đổi giá sản phẩm sau đó không làm đổi hoá đơn cũ.
- [ ] Mã hoá đơn `HD261224-001`, số thứ tự theo ngày VN, cấp trong transaction.
- [ ] Test giỏ: gửi lỗi mạng thì giỏ và khoá còn nguyên kể cả khi tải lại trang; thành công thì xoá giỏ và tạo khoá mới; sửa giỏ sau khi gửi lỗi mạng thì phải hỏi server đơn cũ đã lưu chưa (tìm theo `khoa`) trước khi đổi khoá.
- [ ] Màn hình: ô tìm và nút quét to; tên và giá thật to; nút −/+; bấm vào giá để sửa cho riêng đơn này; dòng nhắc nhỏ khi thiếu tồn; nút Tạo hoá đơn khoá khi đang gửi. Commit.

### Task 6B: Đơn nháp

**Files:** `lib/don_nhap.js`, `backend/tests/don_nhap.test.ts`, `lib/gio.svelte.ts`, `man/DonNhap.svelte`

- **Giỏ đang bán** nằm trong máy (IndexedDB), máy khác không thấy, không đụng nhau.
- **Bấm "Lưu nháp"** thì đơn lên server, máy nào cũng thấy, mở ra sửa, bán hoặc xoá được. Không trừ tồn.
- Mở nháp thì server ghi `nguoi_giu` và tăng `phien`; lưu lại thì bỏ `nguoi_giu`. Máy khác đang mở thì hỏi "Ba đang mở đơn này, vẫn lấy?"; đồng ý thì gửi `lay_lai`, phiên cũ hết hiệu lực.
- Khi bán, server xét theo thứ tự trong cùng transaction: `khoa` đã có hoá đơn thì trả hoá đơn cũ; phiên không khớp hoặc nháp không còn thì 409; còn lại tạo hoá đơn và xoá nháp. `khoa` của giỏ được tạo mới mỗi lần mở nháp.

- [ ] Test: máy A lưu, máy B thấy, mở, sửa và bán được; lưu, mở, xoá không đổi tồn; hai máy mở cùng lúc chỉ một máy được; máy bị lấy lại mà bán hoặc lưu thì 409, tồn không đổi; bán xong nháp biến mất; gửi lại cùng `khoa` sau khi nháp đã xoá vẫn trả đúng hoá đơn cũ; bán lỗi thì nháp còn nguyên; lưu nháp mới gửi lại cùng khoá chỉ ra một nháp.
- [ ] Màn hình: nút "Lưu nháp" cạnh nút Tạo hoá đơn, đặt tên gọi không bắt buộc; nút "Đơn nháp (3)" ở đầu tab Bán hàng; danh sách ghi tên gọi, số món, tổng tiền, ai lưu, lúc nào, ai đang mở. Cập nhật khi mở danh sách, khi quay lại app và khi kéo tải lại. Đang có giỏ dở mà mở nháp khác thì hỏi lưu nháp giỏ hiện tại trước.
- [ ] Bị 409 thì giữ nguyên giỏ trên máy và báo "Đơn này đã được mở ở máy khác", không tự xoá.
- [ ] Giá trong nháp khác giá hiện tại thì hiện cả hai giá và cho chọn. Mất mạng thì nút Lưu nháp khoá, giỏ vẫn nằm an toàn trong máy. Commit.

### Task 7: Màn hình Hoá đơn

**Files:** `man/HoaDon.svelte`, `man/ChiTietHoaDon.svelte`

- [ ] Test tải theo mốc: hai đơn trùng thời gian ở ranh giới trang không bị lặp hoặc sót; có đơn mới chen vào giữa lúc lướt vẫn đúng.
- [ ] Danh sách mới nhất trước, nhóm theo ngày. Bộ lọc: Hôm nay, Hôm qua, 7 ngày, chọn ngày; trạng thái; người bán; tìm theo mã. Giữ bộ lọc và vị trí cuộn khi quay lại.
- [ ] Chi tiết có nút Huỷ kèm hỏi lại trong trang (không dùng `confirm()`). Đơn huỷ gạch mờ.
- [ ] Kiểm tra tay: bán rồi huỷ, tồn về như cũ. Commit.

## Bước 5: Import Excel

### Task 8: Import

**Files:** `lib/excel.ts`, `man/quan_ly/ImportExcel.svelte`, `lib/kho.js` (thêm `importHang`), test cho cả hai phía

**Cung cấp:** `docExcel(buf, hangHienCo): {dong: DongHang[], loi: {dong, ly_do}[], canh_bao}`

- [ ] Test đọc: barcode chữ `"0123..."` giữ số 0; ô kiểu số `8934563138165` ra đủ 13 số; chuỗi `"8.93E+12"` là lỗi; thiếu tên/giá/đơn vị là lỗi; trùng barcode trong file là lỗi; không barcode mà trùng tên hàng có sẵn thì cảnh báo.
- [ ] Test server: trùng barcode thì cập nhật và cộng tồn, ô trống giữ thông tin cũ; gửi lại cùng khoá không cộng thêm; một dòng lỗi thì không lưu dòng nào.
- [ ] Màn hình: tải file mẫu (cột barcode định dạng chữ), chọn file, xem trước với dòng lỗi tô đỏ, bấm Lưu. SheetJS chỉ tải khi mở trang này.
- [ ] Kiểm tra bằng **file thật của tiệm**. Commit.

## Bước 6: Quản lý

### Task 9: Trang Quản lý

**Files:** `lib/thong_ke.js`, `backend/tests/thong_ke.test.ts`, `man/quan_ly/{TongQuan,DanhSachHang}.svelte`

**Trả về:** `{doanh_thu, so_don, theo_ngay[], theo_thang[], ban_chay[], sap_het[], gan_het_han[], gia_tri_ton}`

- [ ] Test: không tính đơn huỷ; đơn lúc 23:30 và 00:30 giờ VN rơi đúng hai ngày; giá trị tồn = Σ `ton × gia_nhap`, tồn âm tính 0; gần hết hạn là trong 30 ngày tới hoặc đã quá hạn.
- [ ] Màn hình rộng cho máy tính, mở trên điện thoại vẫn không vỡ: các số chính, biểu đồ cột vẽ bằng HTML/CSS (không thêm thư viện), các bảng. Giá trị tồn ghi là "ước tính", kèm số hàng chưa có giá nhập.
- [ ] Bảng toàn bộ hàng hoá: tìm, lọc, sắp xếp như ở điện thoại, bấm vào dòng để sửa, nút Import Excel (Task 8) nằm ngay đây. Commit.

## Bước 7: PWA và offline

### Task 10: Cài lên màn hình chính, tra giá khi mất mạng

**Files:** `vite.config.ts`, `web/public/` (biểu tượng), `App.svelte`

- [ ] Manifest tiếng Việt, icon Android và iPhone. Service worker lưu giao diện và wasm; **không** lưu `/api`, không chặn `/_/`.
- [ ] Mất mạng: thanh báo ở Task 2B ghi "Mất mạng, chỉ xem giá" kèm giờ cập nhật giá gần nhất, khoá nút Tạo hoá đơn và các nút ghi. Có bản mới thì hiện nút "Cập nhật", không tự tải lại khi đang bán.
- [ ] Kiểm tra trên điện thoại thật: cài, bật chế độ máy bay, mở lại, tìm và quét vẫn ra giá, không bị đăng xuất.
- [ ] Đo theo bảng "Hiệu năng" với dữ liệu mẫu, ghi số đo thật vào `docs/hieu-nang.md`. Mục nào chưa đạt thì sửa rồi đo lại. Commit.

## Bước 8: Đưa lên server

Bước này không có trong bảng ban đầu. Nên làm ngay sau Bước 5 để ba mẹ dùng thử sớm.

### Task 11: Docker, tunnel, sao lưu

**Files:** `Dockerfile`, `compose.yml`, `.env.example`, `.github/workflows/image.yml`, `docs/trien-khai.md`

- [x] Dockerfile nhiều tầng: Node build web, Alpine chạy PocketBase linux_amd64 (sha256 `9e34bd66faa6fbb972d17964f980a47947c1f1e8175edaecc9ad02845f07f607`). Chạy với `--automigrate=false --hooksPool=5`, `GOMEMLIMIT=256MiB`.
- [ ] GitHub Actions: test đạt thì build và đẩy lên GHCR khi gắn tag phiên bản. Sau lần đẩy đầu, chuyển package trên GHCR sang public để server tải không cần đăng nhập. Server chỉ `docker compose pull && docker compose up -d`.
- [x] Compose: `app` (volume `pb_data`, cổng 8090 cho mạng nhà/Tailscale) và `cloudflared` (token trong `.env`), đều `restart: unless-stopped`.
- [x] Tài liệu: cài Linux và Docker, tắt ngủ khi gập máy, tạo superuser, tạo 3 tài khoản và đặt lại mật khẩu ở `/_/`, cập nhật, quay về bản cũ, khôi phục sao lưu.
- [ ] Bản sao lưu nằm cùng ổ với dữ liệu nên hỏng ổ là mất cả hai. Mỗi đêm sau 2 giờ sáng, cron trên server dùng `rclone copy` chép `pb_data/backups` lên Google Drive. Cấu hình rclone (có token) chỉ nằm trên server, không commit.
- [ ] Kiểm tra: từ 4G đăng nhập và bán được, `/_/` ra 404; trong mạng nhà `/_/` mở được; khôi phục thử một bản sao lưu; khởi động lại máy thì app tự lên. Commit.

---

## Đã chốt (2026-12-24)

- Một web chung, không phân quyền: ai đăng nhập cũng xem, bán, nhập, huỷ, import, thống kê được.
- Mỗi người vẫn có tài khoản riêng để biết ai bán, ai đang mở nháp.
- Đã có tên miền trên Cloudflare, app dùng một tên miền phụ.
- Sao lưu chép thêm lên Google Drive mỗi đêm.
- Giỏ đang bán riêng từng máy. Bấm Lưu nháp thì mọi máy đều thấy và thao tác được, cần có mạng.
- Tồn chỉ để tham khảo. Trọng tâm là hạn dùng, để mẹ kịp bỏ hoặc trả hàng.
- Nhập hàng bắt đầu bằng quét mã; hàng mới thì tạo ngay tại chỗ, có chụp ảnh.
- Màu chính xanh lá.
- Repo public: không commit mật khẩu, token, dữ liệu, file Excel, tên miền thật.

## Đổi giao diện (2026-12-25)

- Nút Quét nằm giữa thanh dưới. Quét bán thì hiện món, bấm xác nhận mới vào đơn.
- Chữ và khung còn 80%; riêng ô nhập giữ 16px để iPhone không tự phóng to.
- Luồng bán: lưới ảnh, rồi trang Xác nhận đơn (giảm giá, tiền thối, tên khách, ghi chú, tiền mặt/chuyển khoản). Không có giao hàng.
- Mã VietQR kèm số tiền tạo ngay trong app, không gọi img.vietqr.io. Ảnh QR tự tải lên dùng dự phòng.
- Chạm vào món là mở thẳng trang sửa. Xoá là xoá mềm (`da_xoa`): mọi máy mất món đó, đơn cũ còn nguyên, mã vạch dùng lại được.
- Sổ thu chi: tiền bán tự lấy từ đơn, khoản khác ghi tay. Nhập kho không tự ghi thành khoản chi. Không có quỹ tiền, sổ nợ.
- Lãi tính theo giá nhập lưu lúc bán (`gia_von`); món chưa có giá nhập thì báo riêng.

Còn thiếu: file Excel thật của tiệm, cần trước Bước 5.
