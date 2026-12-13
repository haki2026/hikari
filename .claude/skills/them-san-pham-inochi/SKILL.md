---
name: them-san-pham-inochi
description: Thêm sản phẩm vào catalogue của website (src/app/core/data/products.data.ts) bằng cách tra tên, giá và thông tin cơ bản của sản phẩm trên inochi.vn. Dùng khi người dùng gõ /them-san-pham-inochi kèm tên một hoặc nhiều sản phẩm.
argument-hint: "<tên sản phẩm 1>; <tên sản phẩm 2> ... [ghi chú: giá, danh mục, màu, kèm ảnh...]"
disable-model-invocation: true
---

# /them-san-pham-inochi

Tìm sản phẩm trên https://inochi.vn, lấy tên / giá / thông tin cơ bản, rồi thêm vào catalogue của website này.

Yêu cầu của người dùng: **$ARGUMENTS**

## Công cụ có sẵn

Script `.claude/skills/them-san-pham-inochi/scripts/inochi.mjs` (không cần cài gì thêm). inochi.vn chạy trên Haravan nên script dùng endpoint JSON công khai thay vì parse HTML nặng ~900KB:

```bash
node .claude/skills/them-san-pham-inochi/scripts/inochi.mjs search  "<tên sản phẩm>"
node .claude/skills/them-san-pham-inochi/scripts/inochi.mjs product <handle | URL sản phẩm>
node .claude/skills/them-san-pham-inochi/scripts/inochi.mjs image   <URL ảnh> <đường dẫn file đích>
```

- Trên máy Windows của dự án `node` có thể không nằm trong PATH: dùng `C:\Program Files\nodejs\node.exe` hoặc thêm `C:\Program Files\nodejs` vào PATH trước khi chạy (cũng cần cho `npx ng ...`).
- `search` trả `results[]` (handle, title, url, `matchedWords` / `totalWords` để chấm độ khớp). Nếu cụm đầy đủ không có kết quả, script tự thử lại với ít từ hơn / không dấu (xem `usedQuery`).
- `product` trả dữ liệu đã chuẩn hoá: `price.min/max` và mọi giá đều là **VND nguyên** (ví dụ `524000`), `sizes[]`, `colors[]`, `variants[]`, `images[]`, `descriptionLines[]` (từng dòng văn bản mô tả), `specCandidates[]` (các dòng dạng "Nhãn: giá trị").
- Nếu script lỗi mạng/HTTP hoặc `search` trả rỗng cho sản phẩm chắc chắn có: thử mở `https://inochi.vn/search?q=<tên>` bằng công cụ fetch web để kiểm tra; nếu vẫn không được thì báo người dùng, không đoán dữ liệu.

## Quy trình

### 0. Đọc code hiện tại và chuẩn bị (một lần)

1. Đọc `src/app/core/models/product.model.ts` và `src/app/core/data/products.data.ts` để nắm cấu trúc và văn phong các sản phẩm đã có.
2. Làm các **điều kiện tiên quyết** ở cuối file nếu chưa có (kiểm tra trước, đã có thì bỏ qua).

### 1. Đọc yêu cầu

Tách danh sách sản phẩm từ `$ARGUMENTS`: ngăn cách bằng dòng mới, dấu `;` hoặc gạch đầu dòng (không tách theo dấu phẩy, vì tên có thể chứa dấu phẩy). Mỗi sản phẩm gồm tên + thông tin kèm theo của người dùng (giá, danh mục, màu, "kèm ảnh"...). **Thông tin người dùng cung cấp luôn thắng dữ liệu lấy từ Inochi.** Danh sách trống thì hỏi lại.

### 2. Tìm trên inochi.vn

Chạy `search` cho từng sản phẩm (có thể chạy song song, tối đa ~3 request cùng lúc).

- Có đúng một kết quả khớp tất cả từ (`matchedWords == totalWords`), hoặc một kết quả vượt trội so với phần còn lại → dùng nó.
- Nhiều kết quả mơ hồ (ví dụ chỉ gõ "Omi") → liệt kê và hỏi người dùng chọn bằng AskUserQuestion (gộp các câu hỏi của nhiều sản phẩm vào một lần). Không đoán.
- Không có kết quả → báo "không tìm thấy trên inochi.vn", bỏ qua sản phẩm đó, vẫn xử lý các sản phẩm còn lại. Không tự bịa dữ liệu.
- Sản phẩm đã có trong `PRODUCTS` (trùng `id` hoặc cùng tên) → mặc định bỏ qua và báo; chỉ cập nhật nếu người dùng yêu cầu.

### 3. Lấy chi tiết

Chạy `product <handle>` cho từng sản phẩm đã chọn. Dùng **giá bán** (`price`), không dùng `compareAtPrice` (giá gạch ngang). Chỉ truy cập các sản phẩm được yêu cầu, không crawl cả site.

### 4. Chuyển sang kiểu `Product`

| Trường | Cách điền |
| --- | --- |
| `id` | `handle` của Inochi (ASCII, duy nhất). Quá dài (>40 ký tự) thì rút gọn nhưng vẫn duy nhất. |
| `sku` | `defaultVariant.sku`; rỗng thì tự tạo theo mẫu `KS-<DÒNG>-<DUNG TÍCH>`. Phải duy nhất. |
| `name` | `title` giữ nguyên (không tự thêm "Kanso"), trừ khi người dùng yêu cầu đổi. |
| `line` | Theo mẫu `Dòng Hanabi • Inox 304`: tên dòng lấy từ tên sản phẩm (Hanabi, Omi, Fuji, Kuro...), kèm chất liệu. Không có tên dòng thì dùng `type` của Inochi. |
| `spec` | Một dòng ngắn, ví dụ `Inox 304 • Giữ lạnh 24h`. |
| `badge` | Nhãn rất ngắn: chất liệu (`Inox 304`, `Vân đá`, `Ceramic`) hoặc `Bộ sưu tập` nếu là bộ. |
| `category` | `bottle` (bình, ly, cốc giữ nhiệt) hoặc `cookware` (nồi, chảo, quánh, xoong, bộ nồi chảo). **Loại khác (hộp thực phẩm, thùng rác...) thì dừng và hỏi người dùng**: thêm danh mục mới phải sửa `CategoryId`, `CATEGORY_OPTIONS`, `CATEGORY_LABELS`, menu và trang chủ. |
| `material` | `inox`, `stone` (vân đá) hoặc `ceramic` (gốm sứ), suy từ tên/mô tả. Chất liệu khác (nhôm, nhựa, thuỷ tinh...) thì hỏi người dùng có muốn mở rộng `MaterialId` và `MATERIAL_OPTIONS` không. |
| `price` | Giá của size mặc định = `sizes[0].price`. **Bắt buộc trùng đúng giá của một phần tử trong `sizes`** (test kiểm tra điều này). |
| `sizes` | Từ `sizes[]` của script, nhãn gọn (`750ml`, `Chảo rán 20cm`). Chỉ có một size mà nhãn là `Tiêu chuẩn` thì dùng dung tích/kích thước trong mô tả (`750ml`) nếu có. |
| `colors` | Từ `colors[]`. Bỏ các biến thể chỉ khác ngôn ngữ (`Song ngữ`, `Bilingual`), tối đa ~6 màu. Rỗng thì lấy màu trong thông số ("Màu sắc: ...") hoặc `Mặc định`. Luôn có ít nhất 1 màu, mỗi màu có `image` (xem phần Ảnh). |
| `rating`, `reviewCount` | Inochi không cung cấp: để `0` và `0`. **Không bịa đánh giá.** |
| `popular` | `max(popular hiện có) + 1`. Nếu người dùng chỉ định thứ hạng, dồn các hạng khác để vẫn duy nhất. |
| `headline` | Một câu ngắn (≤ 60 ký tự) nêu điểm nổi bật. |
| `description` | 2–3 câu tiếng Việt **tự viết lại** từ thông tin thật. Không dán nguyên văn mô tả quảng cáo của Inochi. |
| `highlights` | 3 gạch đầu dòng ngắn từ ưu điểm có thật trong nguồn. |
| `keySpecs` | Đúng 4 dòng như các sản phẩm khác: Dung tích/Kích thước, Chất liệu, Giữ nhiệt hoặc Loại bếp, Trọng lượng hoặc `WARRANTY_ROW`. |
| `specs` | 4–6 dòng từ `specCandidates` (kích thước, trọng lượng, chất liệu, lớp phủ, loại bếp...). Giữ nguyên đơn vị. **Thông số không có trong nguồn thì bỏ, không điền.** Bảo hành dùng `WARRANTY_ROW` (chính sách của site); nếu nguồn ghi khác thì nêu trong báo cáo. |
| `reviews` | `[]` |

### Ảnh

- **Mặc định: không tải ảnh.** Ảnh và văn bản quảng cáo trên inochi.vn thuộc bản quyền Inochi; người dùng chỉ yêu cầu tên, giá, thông tin cơ bản. Copy `.claude/skills/them-san-pham-inochi/assets/placeholder.svg` vào `public/images/products/placeholder.svg` (nếu chưa có) và dùng `img('placeholder')` cho mọi màu. Ghi rõ trong báo cáo là ảnh đang là placeholder.
- **Chỉ tải ảnh khi người dùng yêu cầu rõ** ("kèm ảnh", "lấy ảnh"...), và nhắc họ cần chắc chắn có quyền sử dụng ảnh đó:
  - `node .../inochi.mjs image <URL> public/images/products/<id>[-<màu>].<đuôi>`; ảnh theo màu lấy từ `colors[].image`, không có thì `images[0]`; tối đa 1 ảnh mỗi màu, tối đa 6 file mỗi sản phẩm.
  - Luôn lưu về `public/images/products/`; không bao giờ để URL của inochi.vn trong code (hotlink).
  - Thêm helper cạnh `img(...)` nếu chưa có: ``const photo = (file: string) => `images/products/${file}`;`` (nhận tên file kèm đuôi) rồi dùng `photo('<id>.png')`.
  - Cảnh báo nếu file > 500KB.

### 5. Ghi vào code

- Chỉ sửa `src/app/core/data/products.data.ts` (cộng các điều kiện tiên quyết bên dưới): thêm object vào **cuối** mảng `PRODUCTS`, đúng thứ tự trường như `Product`, theo format của file (dấu nháy đơn, dấu phẩy cuối, thụt 2 dấu cách, theo `.prettierrc`).
- Thêm một dòng chú thích phía trên mỗi sản phẩm mới để truy vết: `// Nguồn: <URL sản phẩm> (lấy ngày <YYYY-MM-DD>)`.
- Giá trong code là số nguyên VND, không dấu chấm phân cách (`524000`).

### 6. Kiểm chứng

Chạy (nhớ PATH của node): `npx ng test --watch=false` rồi `npx ng build`. Cả hai phải xanh; nếu fail thì sửa nguyên nhân (thường là kỳ vọng test phụ thuộc dữ liệu, xem điều kiện tiên quyết số 2), không tắt test. Có thể chạy `npm start` để người dùng xem tại `/san-pham` và `/san-pham/<id>`.

### 7. Báo cáo

Trả lời ngắn gọn bằng tiếng Việt, gồm bảng: sản phẩm | trạng thái (đã thêm / bỏ qua / cần bạn chọn) | giá | link nguồn. Nêu rõ các giả định (danh mục, chất liệu, size mặc định), việc ảnh đang là placeholder, `rating` = 0, và nhắc giá được lấy tại thời điểm chạy nên có thể thay đổi. **Không commit, không push** trừ khi người dùng yêu cầu.

## Điều kiện tiên quyết (làm một lần, bỏ qua nếu đã có)

1. **Ẩn đánh giá khi chưa có.** Sản phẩm mới có `reviewCount = 0`, không được hiện "0.0 ★ (0 nhận xét)".
   - `src/app/shared/ui/product-card/product-card.ts`: bọc khối rating (`app-icon star-fill` ... `nhận xét`) trong `@if (product().reviewCount > 0)`.
   - `src/app/features/product-detail/product-detail.html`: bọc dòng rating ở đầu trang (kèm dấu `|` ngăn cách) và khối tóm tắt trong tab đánh giá bằng `@if (p.reviewCount > 0)`; ở tab đánh giá khi `reviewCount = 0` hiện "Chưa có đánh giá cho sản phẩm này."
2. **Test không được cố định số lượng sản phẩm.** Sửa để lấy từ `PRODUCTS`, giữ nguyên các kiểm tra theo id cụ thể:
   - `src/app/core/services/product.service.spec.ts`: `countByCategory` so với `PRODUCTS.length` và `PRODUCTS.filter(p => p.category === '...').length`.
   - `src/app/core/utils/catalog-filter.spec.ts`: danh sách thứ tự mặc định = `PRODUCTS` sắp theo `popular`; số lượng theo `category` tính từ `PRODUCTS`.
   - `src/app/app.spec.ts`: số thẻ trên `/san-pham` = `PRODUCTS.length`. Test lọc `danh-muc=noi-chao&gia=duoi-400` nếu bị ảnh hưởng bởi sản phẩm mới thì tính kỳ vọng từ dữ liệu.
3. Trang chủ đã đếm số sản phẩm từ `ProductService`, nên không cần sửa gì ở đó.

## Không được làm

- Bịa giá, thông số, đánh giá, ảnh hoặc số liệu nào không có trong nguồn hay trong yêu cầu của người dùng.
- Dán nguyên văn mô tả quảng cáo của Inochi, hoặc hotlink ảnh từ inochi.vn.
- Đổi thương hiệu, thông tin công ty hay màu sắc của site (việc của yêu cầu khác).
- Tự thêm danh mục / chất liệu mới khi chưa hỏi người dùng.
