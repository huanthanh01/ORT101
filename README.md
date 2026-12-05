# ORT101 – Lab 01: From Prompt to Running App (`lab-1`)

## Deliverables Included

- **[lab01-notes.md](./lab01-notes.md)** – Ghi chú thực hành đầy đủ (Parts A, B, C), bảng so sánh Vague Prompt vs Structured Prompt, kiểm chứng phiên bản React & deprecated APIs kèm dẫn chứng lỗi giả định thực tế.
- **[team-board-vague/](./team-board-vague)** – **Part A (Vague Prompt):** Ứng dụng Team Task Board dùng Node.js + Express (Backend, cổng `4000`) & React + Vite + JS (Frontend, cổng `5173`).
- **[team-board-structured/](./team-board-structured)** – **Part B (Structured Prompt):** Ứng dụng Team Board dùng React + Vite + TypeScript (`strict`), lưu trữ `localStorage`, CSS thuần, đúng 4 file mã nguồn trong `src/` (cổng `5174`).

## How to Run Both Apps Simultaneously

### 1. Part A – `team-board-vague` (`http://localhost:5173`)
```bash
cd team-board-vague
npm run install:all
npm run dev
```

### 2. Part B – `team-board-structured` (`http://localhost:5174`)
```bash
cd team-board-structured
npm install
npm run dev
```
