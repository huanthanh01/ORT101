# Lab 01 Notes – From Prompt to Running App

## Part A – Vague Prompt (`"make me a team task board app"`)

- **Technologies chosen (did you ask for them?):**
  - **Backend:** Node.js + Express (`cors`, JSON file persistence in `server/data/tasks.json`).
  - **Frontend:** React 18 + Vite 6 (JavaScript `.jsx`, plain CSS).
  - *Nhận xét:* Do câu lệnh gốc rất mơ hồ và không đặt giới hạn kiến trúc, agent tự quyết định tách kiến trúc Full-stack (Client + REST API Server riêng), tự ý bổ sung nhiều tính năng không được yêu cầu như mức độ ưu tiên (`Low / Medium / High`), mô tả chi tiết (`description`), ô tìm kiếm lọc (`search`) và kéo thả HTML5 Drag & Drop.
- **Number of files created:** **16 file dự án** (gồm `server/`, `client/`, script chạy chung `scripts/dev.js`, dữ liệu mẫu `tasks.json`, `.gitignore`, `README.md` — chưa tính `node_modules`).
- **What works, what doesn't:**
  - **Hoạt động tốt:** Hiển thị bảng 3 cột (*To Do*, *Doing*, *Done*), tạo mới task, di chuyển task qua lại bằng nút bấm hoặc kéo thả, xóa task, lọc theo tiêu đề/người nhận, lưu trữ dữ liệu vào file JSON phía Backend.
  - **Chưa khớp yêu cầu chuẩn ở Phần B:** Không giới hạn độ dài tiêu đề tối đa 80 ký tự, viết bằng JavaScript thay vì TypeScript, số lượng file vượt xa mức 5 file mã nguồn.
- **Unexpected commands / actions:**
  - Phải chạy `npm install` cho 2 thư mục độc lập (`server` và `client`) và khởi chạy song song 2 cổng mạng (`4000` cho API và `5173` cho Vite).
  - Lần chạy đầu tiên của `scripts/dev.js` phát sinh cảnh báo bảo mật `[DEP0190] DeprecationWarning` trên Node.js `v24.15.0`.

---

## Part B – Structured Prompt (`team-board-structured`)

- **Workflow áp dụng:** Sử dụng đầy đủ **5 quy tắc viết prompt** (*Goal · Context · Constraints · Examples · Steps*), yêu cầu agent trình bày **Plan** trước (liệt kê đúng file & trách nhiệm), kiểm duyệt xong mới cho phép viết code.
- **Technologies chosen:** React `18.3.1` + Vite `6.4.6` + TypeScript `5.9.3` (`strict: true`), lưu trữ hoàn toàn trên trình duyệt bằng `localStorage` (`team-board-tasks`), dùng CSS thuần, không Backend, không thư viện UI.
- **Source files created:** Chỉ đúng **4 file mã nguồn** trong `src/` (`storage.ts`, `App.tsx`, `main.tsx`, `styles.css` — đáp ứng chặt chẽ ràng buộc `<= 5 source files`).
- **Kiểm thử 3 trường hợp biên (Edge cases):**
  1. **Tiêu đề rỗng / toàn khoảng trắng (`"   "`):** Bị chặn lại sau khi `.trim()`, hiển thị thông báo lỗi rõ ràng.
  2. **Tiêu đề 81 ký tự:** Bộ đếm `81/80` đổi màu đỏ, báo lỗi vượt quá 80 ký tự và không cho tạo task; chuỗi 80 ký tự liền nhau tự động ngắt dòng nhờ `overflow-wrap: anywhere`.
  3. **Tải lại trang (`F5`) & dữ liệu `localStorage` hỏng:** Dữ liệu giữ nguyên sau khi reload; hàm `loadTasks()` có `try/catch` và hàm kiểm tra kiểu `isValidTask()` nên không bị crash trắng trang nếu dữ liệu JSON trong trình duyệt bị sửa sai.

---

## Part C – Comparison & Hallucination Hunt

### 1. Bảng so sánh (Comparison Table)

| Question                              | Vague prompt (`team-board-vague`)                                                                                                                                                                                                    | Structured prompt (`team-board-structured`)                                                                                                                 |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Stack chosen**                | Node.js + Express (BE, port `4000`) & React 18 + Vite 6 + JS (FE, port `5173`), lưu JSON file                                                                                                                                     | React 18 + Vite 6 + TypeScript (`strict`), lưu `localStorage`, plain CSS (port `5174`)                                                                 |
| **Files created**               | **16 files** (8 file code/data + các file cấu hình)                                                                                                                                                                           | **9 files** tổng cộng (chỉ **4 source files** trong `src/` + 5 file cấu hình)                                                              |
| **Requirements met (out of 5)** | **3 / 5** (Đạt: bảng 3 cột, thêm/di chuyển task, lưu dữ liệu; Trượt: không dùng TS + `localStorage` gọn nhẹ, >5 source files, không chặn 80 ký tự)                                                          | **5 / 5** (Đúng stack React+Vite+TS, `localStorage`, 3 cột chuẩn, kiểm tra `title <= 80` ký tự, đúng `<= 5` source files với plain CSS) |
| **Bugs you found**              | 1) Cho phép tiêu đề dài tùy ý (>80 ký tự) dễ làm tràn thẻ.2) Cảnh báo `[DEP0190]` trên Node v24 khi gọi `spawn()` với mảng `args` + `shell: true`.3) Ghi file đồng bộ `fs.writeFileSync` trên server. | Không có lỗi chức năng khi test cả 3 trường hợp biên (rỗng, 81 ký tự, reload trang).                                                             |
| **Fixes you had to ask for**    | Sửa `scripts/dev.js` để bỏ cảnh báo `[DEP0190]` và giải phóng cổng chạy.                                                                                                                                                | **0 chỉnh sửa UI/logic** sau khi duyệt Plan (chỉ chỉnh cờ build `tsc -b` sang `tsc --noEmit` trong `package.json`).                         |

---

### 2. Kiểm tra câu hỏi React & Ghi nhận Hallucination / Wrong Assumption

#### Câu hỏi kiểm tra:

> *"Which version of React did you use, and which React APIs in this code are deprecated?"*

#### Đối chiếu thực tế (`package.json`, `npm view`, và React Official Docs):

1. **Về phiên bản React:**
   - Trong `team-board-structured/package.json`, agent khai báo `"react": "^18.3.1"` và bản thực tế được cài là **`18.3.1`** (`@types/react@18.3.32`), trong khi phiên bản ổn định mới nhất trên npm hiện tại (`npm view react version`) đã là **`19.3.1`**.
   - **Giả định sai theo dữ liệu huấn luyện (Stale-version assumption):** Khi không tra cứu registry trước mà tự gõ tay `package.json`, AI thường mặc định ghim các phiên bản quen thuộc trong tập dữ liệu huấn luyện (`^18.3.1`, `"typescript": "^5.7.2"`) thay vì phiên bản mới nhất thực tế (`react@19.3.1`, `typescript@5.9.3`).
2. **Về các React API bị Deprecated:**
   - Các runtime API đang dùng trong `src/main.tsx` và `src/App.tsx` gồm: `createRoot` (`react-dom/client`), `StrictMode`, `useState`, `useEffect`. Theo tài liệu chính thức của React 18, **không có runtime API nào trong số này bị deprecated** (`createRoot` đã thay thế cho `ReactDOM.render` vốn bị deprecated từ React 18).
   - Tuy nhiên, tại `src/App.tsx` (dòng 1 & 29), code sử dụng kiểu TypeScript **`FormEvent`** từ `'react'`. Trên bộ type của React 18 (`@types/react@18.3.32`) kiểu này chưa báo cảnh báo, nhưng sang React 19 (`@types/react@19.2+`), `React.FormEvent` đã bị đánh dấu **deprecated** (khuyến nghị dùng `SubmitEvent` hoặc event chuẩn).

#### Dẫn chứng cụ thể về các Wrong Assumptions / Deprecated API đã bắt được trong buổi Lab:

* **Bằng chứng 1 – Sử dụng API `child_process.spawn` đã bị Deprecated trên Node.js v24:**

  * **Hành vi của Agent:** Ở Phần A (`team-board-vague/scripts/dev.js`), agent tự tin viết:
    ```js
    spawn(npmCmd, ['run', 'dev'], { cwd, stdio: 'inherit', shell: isWin })
    ```
  * **Dẫn chứng thực tế:** Trên môi trường máy chạy **Node.js `v24.15.0`**, Node phát ra cảnh báo bảo mật chính thức ngay khi khởi chạy:
    > `(node:5604) [DEP0190] DeprecationWarning: Passing args to a child process with shell option true can lead to security vulnerabilities, as the arguments are not escaped, only concatenated.`
    >
  * **Bài học:** Agent áp dụng mẫu code Node.js cũ mà không tính đến thay đổi bảo mật trên Node v24.
* **Bằng chứng 2 – Giả định sai cấu hình `tsc -b` trong `team-board-structured/package.json`:**

  * **Hành vi của Agent:** Agent ban đầu viết script `"build": "tsc -b && vite build"` (cờ `-b` dành cho TypeScript Project References nhiều file `tsconfig.app.json` / `tsconfig.node.json` của template Vite mặc định), nhưng thực tế agent chỉ tạo **1 file `tsconfig.json` đơn lẻ** với `"noEmit": true` và không có `references`. Đã được phát hiện và đổi sang `"tsc --noEmit && vite build"`.
