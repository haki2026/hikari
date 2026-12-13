---
name: them-san-pham-lnl
description: Thêm sản phẩm vào catalogue của website (src/app/core/data/products.data.ts). Luôn tìm và đọc sản phẩm trên locknlock.vn (LocknLock Việt Nam) bằng trình duyệt Chrome, lấy đầy đủ thông tin (chữ, thông số, tất cả ảnh, kể cả thông tin nằm trong ảnh), ghi trực tiếp vào web với giá niêm yết; web chỉ giới thiệu sản phẩm, không có giỏ hàng. Dùng khi người dùng gõ /them-san-pham-lnl (hoặc /them-san-pham-LnL) kèm tên một hoặc nhiều sản phẩm.
argument-hint: "<tên sản phẩm 1>; <tên sản phẩm 2> ... [ghi chú: giá, danh mục, màu, bỏ ảnh khuyến mãi...]"
disable-model-invocation: true
---

# /them-san-pham-lnl

Tìm sản phẩm trên https://www.locknlock.vn **bằng trình duyệt Chrome**, lấy **đầy đủ** thông tin (chữ, thông số, tất cả ảnh, cả thông tin chỉ nằm trong ảnh), rồi ghi **trực tiếp** vào catalogue của website này, hiển thị **giá niêm yết**. Website chỉ để giới thiệu sản phẩm: **không có giỏ hàng**.

Skill này cùng luồng với `/them-san-pham-inochi`, chỉ khác nguồn dữ liệu (locknlock.vn chạy trên Salesforce Commerce Cloud, không phải Haravan) nên script và cách đọc trang khác.

Yêu cầu của người dùng: **$ARGUMENTS**

## 5 nguyên tắc cố định

1. **Luôn dùng Chrome để tìm và đọc sản phẩm** (công cụ `mcp__claude-in-chrome__*`). Script `lnl.mjs` và web fetch chỉ là công cụ phụ để đối chiếu dữ liệu có cấu trúc và tải ảnh, **không thay thế** Chrome. Chrome không có / không kết nối → dừng và báo người dùng mở Chrome có extension Claude; không tự chuyển sang chỉ dùng script.
2. **Nhúng trực tiếp vào web**: sau khi đọc xong, ghi thẳng sản phẩm vào catalogue (dữ liệu + ảnh lưu trong repo), để nó hiện ngay ở `/san-pham` và `/san-pham/<id>` bằng component của site. Không iframe trang locknlock.vn, không hotlink ảnh, không dẫn link mua hàng sang locknlock.vn. Không hỏi xác nhận từng bước, trừ các trường hợp bắt buộc hỏi nêu bên dưới.
3. **Đầy đủ tất cả thông tin**, từ ảnh đến chữ: toàn bộ ảnh sản phẩm, toàn bộ ảnh trong phần mô tả, mọi tab/mục của trang, mọi thông số, và cả dữ kiện chỉ nằm trong ảnh (đọc ảnh rồi chép thành chữ). "Đầy đủ" là đủ **dữ kiện**, không có nghĩa là sao chép nguyên văn câu quảng cáo. Trên locknlock.vn phần mô tả thường chỉ là một chuỗi ảnh infographic, nên đọc ảnh là bắt buộc.
4. **Giá hiển thị là giá niêm yết** (xem định nghĩa ở bước 3), không phải giá khuyến mãi. LocknLock thường giảm rất sâu (30–70%), nên giá niêm yết cao hơn nhiều so với giá bán đang hiện to trên trang.
5. **Chỉ giới thiệu sản phẩm, không giỏ hàng**: không thêm nút "Thêm vào giỏ / Mua ngay / Đặt hàng", ô số lượng, thanh toán, hay hiện giá khuyến mãi / % giảm / tình trạng "Đã bán hết". Site không còn chức năng Showroom. Nút hành động duy nhất là các nút sẵn có của site (Tư vấn qua hotline, Chia sẻ, sao chép mã SP).

## Công cụ

### Chrome (chính)

Trước lần dùng đầu tiên trong phiên, đọc skill `anthropic-skills:chrome-browser` (gọi qua Skill), rồi nạp công cụ **một lần**:

```
ToolSearch: select:mcp__claude-in-chrome__tabs_context_mcp,mcp__claude-in-chrome__tabs_create_mcp,mcp__claude-in-chrome__tabs_close_mcp,mcp__claude-in-chrome__navigate,mcp__claude-in-chrome__computer,mcp__claude-in-chrome__read_page,mcp__claude-in-chrome__get_page_text,mcp__claude-in-chrome__find,mcp__claude-in-chrome__javascript_tool,mcp__claude-in-chrome__browser_batch
```

Quy tắc: gọi `tabs_context_mcp` trước, tự mở tab mới (không dùng lại tab của người dùng, không dùng lại tabId cũ), gom nhiều thao tác bằng `browser_batch`, đóng các tab đã mở khi xong. Công cụ lỗi 2–3 lần liên tiếp thì dừng và hỏi người dùng, đừng thử mãi.

### Script (phụ)

`.claude/skills/them-san-pham-lnl/scripts/lnl.mjs` (không cần cài gì thêm). locknlock.vn là Salesforce Commerce Cloud: không có JSON sản phẩm công khai, nên script đọc trang tìm kiếm HTML và endpoint `Product-Variation` mà chính trang dùng khi bạn đổi size / màu.

```bash
node .claude/skills/them-san-pham-lnl/scripts/lnl.mjs search  "<tên sản phẩm>"
node .claude/skills/them-san-pham-lnl/scripts/lnl.mjs product <pid | URL sản phẩm>
node .claude/skills/them-san-pham-lnl/scripts/lnl.mjs image   <URL ảnh> <đường dẫn file đích>
```

- Trên máy Windows của dự án `node` có thể không nằm trong PATH: dùng `C:\Program Files\nodejs\node.exe` hoặc thêm `C:\Program Files\nodejs` vào PATH trước khi chạy (cũng cần cho `npx ng ...`).
- `search` trả `results[]` (`pid`, `title`, `url`, `matchedWords` / `totalWords`, `alsoPids`). Cùng một sản phẩm có thể xuất hiện dưới mã nhóm (ví dụ `CAF2425, CAF2625, CAF2825`) và mã biến thể (`B80014187`): script đã gộp thành một dòng, các mã còn lại nằm trong `alsoPids`. Tìm kiếm của site **cần tiếng Việt có dấu** ("bình giữ nhiệt" ra 60 kết quả, "binh giu nhiet" chỉ ra 1).
- `product <pid | URL>` gọi mọi biến thể (size × màu) rồi trả: `title`, `suggestedId`, `breadcrumb[]` (đường dẫn danh mục của site), `sizes[]` (mỗi dòng có `price` = giá bán và **`listPrice` = giá niêm yết**, `sku`, `netWeightKg`), `colors[]` (`name`, `image` = ảnh riêng của màu), `variants[]` (`id`, `sku`, `attrs`, `price`, `compareAtPrice`, `listPrice`, `available`), `price.listMin/listMax`, `images[]` (ảnh sản phẩm của mọi biến thể, đã gộp, không trùng), **`descriptionImages[]`** (ảnh trong tab mô tả), `descriptionLines[]`, `specCandidates[]`, `ignoredRating` (không dùng). Mọi giá là **VND nguyên**. Ảnh gallery đã được yêu cầu bản 1000px / chất lượng 80 để nhẹ mà vẫn rõ.
- **Script không có**: chữ nằm trong ảnh (phần lớn thông số của LocknLock nằm ở đây), và chữ trong các tab ngoài tab mô tả. Hai thứ này chỉ đọc được qua Chrome, vì vậy Chrome là bắt buộc.

## Quy trình

### 0. Đọc code hiện tại và chuẩn bị (một lần)

1. Đọc `src/app/core/models/product.model.ts`, `src/app/core/data/products.data.ts` và `src/app/features/product-detail/product-detail.{ts,html}` để nắm cấu trúc và văn phong.
2. Làm các **điều kiện tiên quyết** ở cuối file nếu chưa có (kiểm tra trước, đã có thì bỏ qua; nếu đã chạy `/them-san-pham-inochi` thì thường đã có đủ).
3. Nạp công cụ Chrome như trên.

### 1. Đọc yêu cầu

Tách danh sách sản phẩm từ `$ARGUMENTS`: ngăn cách bằng dòng mới, dấu `;` hoặc gạch đầu dòng (không tách theo dấu phẩy, vì tên có thể chứa dấu phẩy). Mỗi sản phẩm gồm tên + thông tin kèm theo của người dùng (giá, danh mục, màu, ghi chú ảnh...). **Thông tin người dùng cung cấp luôn thắng dữ liệu lấy từ LocknLock.** Danh sách trống thì hỏi lại. Nếu người dùng gửi ảnh chụp thẻ sản phẩm, lấy tên sản phẩm từ ảnh đó. Người dùng dán thẳng URL `locknlock.vn/vi-vn/.../<pid>.html` thì dùng luôn URL đó, bỏ bước tìm.

### 2. Tìm trên locknlock.vn bằng Chrome

1. `tabs_context_mcp` (createIfEmpty) rồi `tabs_create_mcp` để có tab mới.
2. `navigate` tới `https://www.locknlock.vn/vi-vn/search?q=<tên sản phẩm, mã hoá URL>`; đọc kết quả bằng `get_page_text` / `read_page` (kèm screenshot nếu cần). Gõ tên **có dấu**. Nếu cụm đầy đủ không ra kết quả, thử ít từ hơn (tên dòng + dung tích, hoặc mã model như `LHC4125`). Một trang hiện tối đa 60 sản phẩm.
3. Chọn sản phẩm:
   - Đúng một kết quả khớp tất cả từ, hoặc một kết quả vượt trội → dùng nó.
   - Nhiều kết quả mơ hồ (ví dụ chỉ gõ "Name") → liệt kê và hỏi người dùng bằng AskUserQuestion (gộp câu hỏi của nhiều sản phẩm vào một lần). Không đoán. Chạy `search` để lấy danh sách có chấm điểm khớp.
   - Không có kết quả → báo "không tìm thấy trên locknlock.vn", bỏ qua sản phẩm đó, vẫn xử lý các sản phẩm còn lại.
   - Đã có trong `PRODUCTS` (trùng `id`, `sku` hoặc cùng tên) → mặc định bỏ qua và báo; chỉ cập nhật nếu người dùng yêu cầu.
4. Mở trang sản phẩm (click kết quả hoặc `navigate` tới URL của nó). Chỉ mở các sản phẩm được yêu cầu, không crawl cả site.

### 3. Đọc đầy đủ trang sản phẩm (trong Chrome)

Làm đủ cả bốn việc, rồi gộp thành một bản ghi nhận trước khi viết code:

1. **Chữ trên trang**: `get_page_text` + `read_page`; bấm mở **từng tab / mục**: "Lựa chọn chi tiết (Thông tin chi tiết sản phẩm)", "Đánh giá", "Hỏi đáp", "Xem thêm". Tab "Xem thêm" chỉ là chính sách giao nhận / đổi trả chung của Lock&Lock, **không đưa vào dữ liệu sản phẩm**. Đọc cả phần mô tả ngắn và tên các lựa chọn (size, màu) quanh nút chọn.
2. **Giá**: chọn lần lượt từng size / màu trên trang và ghi cả giá bán lẫn giá gạch ngang của từng lựa chọn (giá đổi theo biến thể, ví dụ chảo 24cm / 26cm / 28cm có giá khác nhau). **Giá niêm yết = giá gạch ngang** khi nó cao hơn giá bán; nếu sản phẩm không có giá gạch ngang thì giá niêm yết = giá bán. Script đã tính sẵn ở `listPrice`; đối chiếu với giá đang hiện trên trang.
3. **Chữ nằm trong ảnh**: cuộn qua từng ảnh trong phần mô tả và từng ảnh trong gallery, dùng `screenshot` / `zoom` để đọc. Chép lại thành chữ mọi dữ kiện thấy được: dung tích, kích thước, trọng lượng, chất liệu, thời gian giữ nóng/lạnh, lớp phủ chống dính, cấu tạo, tính năng, loại bếp (gas / từ / hồng ngoại), nhiệt độ chịu được, hướng dẫn sử dụng, bảo quản, lưu ý, bảo hành, phụ kiện đi kèm (bộ nồi chảo: số món và kích thước từng món)... Giữ nguyên số liệu và đơn vị. Chữ quá nhỏ hoặc mờ không đọc chắc được thì **không đoán**, ghi vào báo cáo.
4. **Dữ liệu có cấu trúc**: chạy `product <pid hoặc URL>` để lấy SKU, mọi biến thể, `listPrice`, `images[]`, `descriptionImages[]`. Nếu khác với những gì thấy trên trang thì **lấy trang làm chuẩn** và nêu chênh lệch trong báo cáo. Các điểm hay lệch:
   - Tên nói "7 màu" nhưng danh sách lựa chọn màu ít hơn (ví dụ thiếu màu Đỏ dù gallery có ảnh Đỏ): hỏi lại trên trang xem màu đó còn bán không; mặc định chỉ đưa vào `colors` các màu có trong danh sách lựa chọn, ảnh của màu thiếu vẫn nằm trong gallery.
   - `ignoredRating`: site hiện sao dù chưa có đánh giá nào (`reviewCount` 0). **Không sao chép.**
   - `available: false`, "Đã bán hết": chỉ ghi vào báo cáo, không đưa lên web.

### 4. Chuyển sang kiểu `Product`

| Trường | Cách điền |
| --- | --- |
| `id` | `suggestedId` của script (slug ASCII từ tên, ≤ 40 ký tự). Trùng `id` đã có thì thêm đuôi mã model chữ thường (`-lhc4125`). Phải duy nhất. |
| `sku` | `sizes[0].sku` (mã model của size mặc định, ví dụ `LHC4125BLU`, `CAF2425`); không có thì `defaultVariant.sku`; vẫn rỗng thì tự tạo `KS-<DÒNG>-<DUNG TÍCH>`. Phải duy nhất. |
| `name` | Tên trên LocknLock thường bị nhồi: liệt kê màu / kích thước trong ngoặc, mã model nối đuôi, đôi khi sai chính tả ("Nhiêt"). Giữ tên gốc rồi bỏ phần liệt kê màu / kích thước trong ngoặc và mã model ở cuối (chúng đã có trong `colors`, `sizes`, `sku`), sửa lỗi chính tả rõ ràng, giữ "LocknLock" và tên dòng (không tự thêm "Kanso"). Ví dụ: `Bình Giữ Nhiệt LocknLock Name Tumbler 500ml`. Người dùng yêu cầu tên khác thì dùng tên đó. Nêu các chỗ đã sửa trong báo cáo. |
| `line` | Theo mẫu `Dòng Name Tumbler • Inox 304`: tên dòng lấy từ tên sản phẩm (Name Tumbler, IH Brawny, Suit Detachable, Edge...), kèm chất liệu. Không có tên dòng thì dùng tên danh mục cuối trong `breadcrumb`. |
| `spec` | Một dòng ngắn, ví dụ `Inox 304 • Giữ lạnh 24h`. |
| `badge` | Nhãn rất ngắn: chất liệu (`Inox 304`, `Vân đá`, `Ceramic`) hoặc `Bộ sưu tập` nếu là bộ. |
| `category` | `bottle` (bình, ly, cốc giữ nhiệt) hoặc `cookware` (nồi, chảo, quánh, xoong, bộ nồi chảo). Dựa vào `breadcrumb` (`Bình Nước…` → bottle, `Nồi & chảo` → cookware). **Loại khác (hộp thực phẩm, ấm đun, dụng cụ nhà bếp, đồ điện...) thì dừng và hỏi người dùng**: thêm danh mục mới phải sửa `CategoryId`, `CATEGORY_OPTIONS`, `CATEGORY_LABELS`, menu và trang chủ. |
| `material` | `inox`, `stone` (vân đá) hoặc `ceramic` (gốm sứ), suy từ tên / thông số / ảnh. Chất liệu khác (nhôm chống dính, nhựa Tritan, thuỷ tinh...) thì hỏi người dùng có muốn mở rộng `MaterialId` và `MATERIAL_OPTIONS` không. Lưu ý chảo LocknLock phần lớn là **nhôm** chống dính, nên thường rơi vào trường hợp phải hỏi. |
| `price` | **Giá niêm yết** của size mặc định = `sizes[0].listPrice`. **Bắt buộc trùng đúng giá của một phần tử trong `sizes`** (test kiểm tra điều này). |
| `sizes` | Từ `sizes[]` của script, nhãn gọn (`500ml`, `Chảo 24cm`: bỏ chữ "Size " thừa), `price` = **`listPrice`**. Chỉ có một size mà nhãn là `Tiêu chuẩn` thì dùng dung tích / kích thước đọc được từ trang hoặc ảnh (`540ml`) nếu có. |
| `colors` | Từ `colors[]`. Rỗng thì lấy màu trong thông số / tên (`Màu Đen`) hoặc `Mặc định`. Luôn có ít nhất 1 màu; mỗi màu có `image` là ảnh đã tải về của màu đó (xem phần Ảnh). |
| `gallery` | **Tất cả** ảnh sản phẩm đã tải (trừ ảnh bị loại, xem phần Ảnh), theo thứ tự của script. Đã gồm ảnh của từng màu. |
| `detailImages` | **Tất cả** ảnh trong phần mô tả (`descriptionImages[]`), theo thứ tự. Bỏ trường này nếu sản phẩm không có. |
| `rating`, `reviewCount` | LocknLock không có đánh giá thật: để `0` và `0`. **Không bịa đánh giá, không dùng số sao của site.** |
| `popular` | `max(popular hiện có) + 1`. Nếu người dùng chỉ định thứ hạng, dồn các hạng khác để vẫn duy nhất. |
| `headline` | Một câu ngắn (≤ 60 ký tự) nêu điểm nổi bật. |
| `description` | 2–3 câu tiếng Việt **tự viết lại** từ thông tin thật; không dán nguyên văn đoạn quảng cáo của LocknLock. |
| `highlights` | **Mọi** ưu điểm / tính năng có thật trong nguồn (chữ và ảnh), mỗi dòng ngắn; thường 3–8 dòng. |
| `keySpecs` | Đúng 4 dòng: Dung tích/Kích thước, Chất liệu, Giữ nhiệt hoặc Loại bếp, Trọng lượng hoặc `WARRANTY_ROW`. Mục nào không có trong nguồn thì thay bằng mục có thật khác (Màu sắc, Dòng sản phẩm...), không điền bừa. |
| `specs` | **Tất cả** thông số có trong nguồn (kích thước, dung tích, trọng lượng, chất liệu / thành phần, lớp phủ, loại bếp, thời gian giữ nhiệt, hướng dẫn sử dụng, bảo quản, lưu ý, màu...), không giới hạn số dòng. Giữ nguyên số liệu và đơn vị. **Thông số không có trong nguồn thì bỏ, không điền.** `netWeightKg` của script chỉ dùng làm trọng lượng khi trang hoặc ảnh cũng ghi trọng lượng khớp; nếu không thì bỏ và nêu trong báo cáo. Bảo hành dùng `WARRANTY_ROW` (chính sách của site); nếu nguồn ghi khác thì nêu trong báo cáo. |
| `reviews` | `[]` |

### Ảnh (luôn tải về, đủ bộ)

Người dùng đã yêu cầu đầy đủ ảnh, nên **luôn tải tất cả**, không dùng placeholder cho sản phẩm có ảnh thật.

- **Ảnh cần tải**: toàn bộ `images[]` (gallery, gồm ảnh từng màu) và toàn bộ `descriptionImages[]`. Không giới hạn số file. Mỗi URL chỉ tải một lần (script đã loại ảnh trùng).
- **Ảnh bị loại** (mặc định): ảnh / banner khuyến mãi, flash sale, quà tặng, voucher, "mua kèm", logo sàn thương mại điện tử, banner chính sách giao hàng / đổi trả, vì là ưu đãi tạm thời hoặc nội dung chung của LocknLock chứ không phải thông tin sản phẩm. **Xem từng ảnh** (mở trong Chrome hoặc Read file sau khi tải) trước khi đưa vào dữ liệu; ảnh bị loại thì xoá file và nêu trong báo cáo. Người dùng yêu cầu rõ lấy cả ảnh đó thì giữ lại.
- **Cách tải**: `node .claude/skills/them-san-pham-lnl/scripts/lnl.mjs image <URL> public/images/products/<id>/<tên>.<đuôi>` với tên: `gallery-01`, `gallery-02`... (đánh số lại sau khi loại ảnh), `detail-01`, `detail-02`... Đuôi lấy theo phần đường dẫn của URL (bỏ `?sw=...`), thường là `.jpg`. Truyền URL trong dấu nháy kép vì có ký tự `&`, `,` và `%`.
- **Ảnh từng màu**: dùng lại đúng file gallery có cùng URL với `colors[].image`; URL chưa có trong gallery thì thêm vào gallery. Không có ảnh riêng cho màu thì dùng `gallery[0]`.
- Chỉ lưu trong `public/images/products/<id>/`; **không bao giờ** để URL locknlock.vn / demandware trong code.
- Thêm helper cạnh `img(...)` nếu chưa có: ``const photo = (file: string) => `images/products/${file}`;`` rồi dùng `photo('<id>/gallery-01.jpg')`.
- Cảnh báo (không chặn) khi file > 500KB; báo tổng dung lượng ảnh của sản phẩm.
- Tải ảnh thất bại thì thử lại 1 lần; vẫn lỗi thì dùng `img('placeholder')` (copy `.claude/skills/them-san-pham-lnl/assets/placeholder.svg` vào `public/images/products/placeholder.svg` nếu chưa có) và nêu rõ trong báo cáo.

### 5. Ghi trực tiếp vào web

- Sửa `src/app/core/data/products.data.ts`: thêm object vào **cuối** mảng `PRODUCTS`, đúng thứ tự trường như `Product`, theo format của file (dấu nháy đơn, dấu phẩy cuối, thụt 2 dấu cách, theo `.prettierrc`). Cộng với các điều kiện tiên quyết bên dưới và các file ảnh trong `public/images/products/`.
- Thêm một dòng chú thích phía trên mỗi sản phẩm mới để truy vết: `// Nguồn: <URL sản phẩm> (lấy ngày <YYYY-MM-DD>)`.
- Giá trong code là số nguyên VND, không dấu chấm phân cách (`538000`).

### 6. Kiểm chứng

1. Chạy (nhớ PATH của node): `npx ng test --watch=false` rồi `npx ng build`. Cả hai phải xanh; nếu fail thì sửa nguyên nhân (thường là kỳ vọng test phụ thuộc dữ liệu, xem điều kiện tiên quyết số 2), không tắt test.
2. Kiểm tra mọi đường dẫn ảnh trong dữ liệu (`colors[].image`, `gallery`, `detailImages`) đều tồn tại trong `public/`, và không còn URL `locknlock.vn` / `demandware` trong `src/`.
3. **Xem lại bằng Chrome**: chạy `npm start` ở nền, mở `http://localhost:4200/san-pham` và `/san-pham/<id>` trong tab mới. Kiểm tra: thẻ sản phẩm có ảnh thật, giá là giá niêm yết, gallery và ảnh mô tả hiện đủ không vỡ ảnh (ảnh mô tả hiện 3 ảnh đầu, bấm "Xem thêm" để mở hết; bấm ảnh chính để xem ảnh lớn), không có dòng "0.0 ★", **không có nút giỏ hàng / mua ngay**, tab thông số và tab đánh giá đúng. Xong thì đóng tab đã mở và tắt dev server.

### 7. Báo cáo

Trả lời ngắn gọn bằng tiếng Việt, gồm bảng: sản phẩm | trạng thái (đã thêm / bỏ qua / cần bạn chọn) | giá niêm yết | link nguồn. Nêu rõ:
- giả định (danh mục, chất liệu, size mặc định) và những dữ kiện **đọc từ ảnh**;
- chỗ đã chỉnh tên sản phẩm so với tên gốc trên LocknLock;
- số ảnh đã tải (gallery / mô tả), ảnh nào bị loại và lý do, file nào > 500KB;
- chữ trong ảnh không đọc chắc được (nếu có), chênh lệch giữa trang và dữ liệu của script (nếu có, ví dụ màu có ảnh nhưng không có trong danh sách lựa chọn);
- giá bán thực tế trên LocknLock so với giá niêm yết đang hiển thị, sản phẩm đang "Đã bán hết" (nếu có), `rating` = 0, và giá lấy tại thời điểm chạy nên có thể thay đổi;
- một dòng nhắc: ảnh và nội dung thuộc Lock&Lock, người dùng cần chắc chắn có quyền sử dụng trên website.

**Không commit, không push** trừ khi người dùng yêu cầu.

## Điều kiện tiên quyết (làm một lần, bỏ qua nếu đã có)

1. **Ẩn đánh giá khi chưa có.** Sản phẩm mới có `reviewCount = 0`, không được hiện "0.0 ★ (0 nhận xét)".
   - `src/app/shared/ui/product-card/product-card.ts`: bọc khối rating (`app-icon star-fill` ... `nhận xét`) trong `@if (product().reviewCount > 0)`.
   - `src/app/features/product-detail/product-detail.html`: bọc dòng rating ở đầu trang (kèm dấu `|` ngăn cách) và khối tóm tắt trong tab đánh giá bằng `@if (p.reviewCount > 0)`; ở tab đánh giá khi `reviewCount = 0` hiện "Chưa có đánh giá cho sản phẩm này."
2. **Test không được cố định số lượng sản phẩm.** Sửa để lấy từ `PRODUCTS`, giữ nguyên các kiểm tra theo id cụ thể:
   - `src/app/core/services/product.service.spec.ts`: `countByCategory` so với `PRODUCTS.length` và `PRODUCTS.filter(p => p.category === '...').length`; test `related` không cố định danh sách id đầy đủ.
   - `src/app/core/utils/catalog-filter.spec.ts`: danh sách thứ tự mặc định = `PRODUCTS` sắp theo `popular`; số lượng theo `category`, khoảng giá và tìm kiếm theo tên tính từ `PRODUCTS`.
   - `src/app/app.spec.ts`: số thẻ trên `/san-pham` = `PRODUCTS.length`. Test lọc `danh-muc=noi-chao&gia=duoi-400` nếu bị ảnh hưởng bởi sản phẩm mới thì tính kỳ vọng từ dữ liệu.
3. **Hỗ trợ gallery đầy đủ và ảnh mô tả.** Model và trang chi tiết hiện chỉ có một ảnh mỗi màu.
   - `src/app/core/models/product.model.ts`: thêm hai trường tuỳ chọn `gallery?: readonly string[]` (mọi ảnh sản phẩm, phần tử đầu là ảnh chính) và `detailImages?: readonly string[]` (ảnh trong phần mô tả), kèm chú thích như các trường khác; đường dẫn tính từ `<base href>`.
   - `product-detail.{ts,html}`: khi có `gallery`, ảnh chính lấy theo chỉ số gallery và hàng thumbnail liệt kê **toàn bộ** `gallery` (không chỉ theo màu); chọn màu thì chuyển ảnh chính sang ảnh của màu đó. Khi không có `gallery` thì giữ hành vi cũ (theo `colors`), để các sản phẩm cũ không đổi. Giữ nguyên style hiện có, ảnh dùng `loading="lazy"` (trừ ảnh chính), có `width`/`height` và `alt` có nghĩa.
   - Tab "Mô tả sản phẩm": sau phần chữ, nếu có `detailImages` thì xếp dọc từng ảnh (rộng tối đa bằng cột nội dung, bo góc như card; hiện 3 ảnh đầu, nút "Xem thêm" mở phần còn lại), `alt` dạng `<tên sản phẩm> — thông tin chi tiết <n>`.
4. **Không giỏ hàng.** Site hiện không có giỏ hàng / thanh toán và chỉ nêu "không phát sinh giao dịch trực tuyến". Giữ nguyên như vậy: khi thêm sản phẩm hay sửa component, không thêm nút mua, số lượng, giỏ hàng, hay link tới trang mua của locknlock.vn.
5. Trang chủ đã đếm số sản phẩm từ `ProductService`, nên không cần sửa gì ở đó.

## Không được làm

- Dùng script / web fetch **thay cho** Chrome để tìm và đọc sản phẩm.
- Bịa giá, thông số, đánh giá, ảnh hoặc số liệu nào không có trong nguồn hay trong yêu cầu của người dùng; đoán chữ trong ảnh khi không đọc chắc được; sao chép số sao của site khi chưa có đánh giá.
- Hiện giá khuyến mãi, % giảm, nhãn "Đã bán hết" / flash sale, hoặc thêm bất kỳ nút giỏ hàng / mua ngay / đặt hàng nào.
- Iframe trang locknlock.vn, hotlink ảnh từ locknlock.vn / demandware, hoặc dán nguyên văn các đoạn quảng cáo của LocknLock.
- Đổi thương hiệu, thông tin công ty hay màu sắc của site (việc của yêu cầu khác).
- Tự thêm danh mục / chất liệu mới khi chưa hỏi người dùng.
