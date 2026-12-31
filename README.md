# TaskFlow — Simple Task Management App

Aplikasi **Task Management** sederhana dengan Next.js, FastAPI, PostgreSQL, dan AI Chatbot Gemini.

Dibangun dengan fokus pada **kesederhanaan, struktur kode modular yang mudah dibaca, dan kemudahan modifikasi** (misalnya saat menambahkan field baru).

---

## Fitur Utama

### Wajib
- **Autentikasi JWT** (`POST /api/auth/login`, `GET /api/auth/me`) dengan password di-hash menggunakan `bcrypt`.
- **Manajemen Task (CRUD Lengkap)**:
  - Melihat daftar seluruh task dengan informasi judul, deskripsi, status, deadline, dan assignee.
  - Menambah task baru dan mengedit task melalui 1 modal reusable (`TaskModal.jsx`).
  - Menghapus task dengan konfirmasi.
  - Mengubah status task secara langsung dari tabel (`Todo`, `In Progress`, `Done`).
  - Memilih **assignee** dari dropdown yang diambil langsung dari endpoint `GET /api/users`.
- **Filter & Pencarian**: Filter status (`All`, `Todo`, `In Progress`, `Done`) dan pencarian berdasarkan judul, deskripsi, atau nama assignee.
- **UI Minimalis & User-Friendly**: Tema light mode dengan palet warna Sky Blue (`#0284C7`) & Slate Navy (`#0F172A`), ringkasan statistik task, dan indikator deadline *overdue*.

### Bonus
- **AI Chatbot (Google Gemini)**: Widget chat di pojok kanan bawah yang terintegrasi ke backend FastAPI untuk menjawab pertanyaan seputar data task secara real-time dari PostgreSQL.

---

## Tech Stack

| Layer | Teknologi |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), JavaScript (`.jsx`), Tailwind CSS v4, Lucide Icons |
| **Backend** | Python 3.10+, FastAPI, SQLAlchemy (sync), Pydantic v2, PyJWT, bcrypt |
| **Database** | PostgreSQL |
| **AI Chatbot** | Google Gemini API (`google-genai`, model `gemini-3.5-flash-lite`) |

---

## Struktur Project

```text
Simple-Task-Management-App/
├── backend/
│   ├── main.py              # Entry point FastAPI + CORS + lifespan
│   ├── database.py          # Koneksi PostgreSQL (SQLAlchemy)
│   ├── models.py            # Model tabel: User & Task
│   ├── schemas.py           # Schema request & response (Pydantic)
│   ├── auth.py              # Hashing bcrypt & JWT authentication
│   ├── seed.py              # Auto-create DB + seed user & contoh task
│   ├── routers/
│   │   ├── auth.py          # /api/auth/login, /api/auth/me
│   │   ├── users.py         # /api/users
│   │   ├── tasks.py         # /api/tasks (CRUD + PATCH status)
│   │   └── chat.py          # /api/chat (Gemini AI Chatbot)
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── login/page.jsx
│   │   │   └── page.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── TaskTable.jsx
│   │   │   ├── TaskModal.jsx
│   │   │   └── ChatWidget.jsx
│   │   └── lib/
│   │       └── api.js       # Helper fetch API terpusat
│   └── .env.local.example
├── docs/
│   ├── postman_collection.json
│   ├── erd.png
│   └── erd.dbml
├── docker-compose.yml
└── README.md
```

---

## Cara Menjalankan Project

### 1. Prasyarat
- **Python 3.10+**
- **Node.js 18+** & npm
- **PostgreSQL** (lokal **atau** melalui Docker Compose)

### 2. Setup Database PostgreSQL

Pilih **salah satu** opsi berikut:

- **Opsi A — PostgreSQL Lokal (Windows/Mac/Linux):**
  Pastikan service PostgreSQL sudah berjalan, lalu isi password user `postgres` pada `backend/.env` (lihat langkah 3). Database `task_management` akan **otomatis dibuat** saat menjalankan `seed.py`.
- **Opsi B — Docker Compose:**
  ```bash
  docker compose up -d
  ```
  Kredensial default: `postgres` / `postgres`, port `5432`, database `task_management`.

### 3. Jalankan Backend (FastAPI)

```bash
cd backend

# Buat virtual environment & aktifkan
python -m venv .venv
# Windows (PowerShell):
.venv\Scripts\Activate.ps1
# Mac/Linux:
# source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Salin env file (jika belum ada), lalu sesuaikan DATABASE_URL & GEMINI_API_KEY
copy .env.example .env

# Buat database, tabel, dan isi data awal (users & sample tasks)
python seed.py

# Jalankan server
uvicorn main:app --reload
```

Backend berjalan di `http://localhost:8000` (Swagger UI interaktif tersedia di `http://localhost:8000/docs`).

### 4. Jalankan Frontend (Next.js)

Buka terminal baru:

```bash
cd frontend
npm install
copy .env.local.example .env.local
npm run dev
```

Frontend berjalan di `http://localhost:3000`.

### 5. Akun Demo Login

| Nama | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@taskflow.app` | `password123` |
| Budi Santoso | `budi@taskflow.app` | `password123` |
| Siti Rahma | `siti@taskflow.app` | `password123` |
| Andi Wijaya | `andi@taskflow.app` | `password123` |

---

## Bonus: AI Chatbot (Google Gemini)

### Cara Kerja Chatbot
1. Frontend mengirim pertanyaan user dari `ChatWidget.jsx` ke endpoint `POST /api/chat` (dilindungi JWT).
2. Backend (`backend/routers/chat.py`) melakukan query langsung ke PostgreSQL untuk mengambil seluruh data **task** (beserta nama **assignee** via `joinedload`) dan daftar **user**.
3. Data tersebut diserialisasi ke format **JSON** dan digabungkan ke dalam prompt terstruktur bersama **tanggal hari ini** (`date.today().isoformat()`) dan instruksi agar LLM menjawab hanya berdasarkan data aktual di database.
4. Prompt dikirim ke **Google Gemini API** menggunakan SDK resmi **`google-genai`**.
5. Jawaban dari Gemini dikembalikan sebagai JSON `{ "reply": "..." }` dan ditampilkan di widget chat.

### Library & Model yang Digunakan
- **Library Python:** `google-genai`
- **Model Default:** `gemini-3.5-flash-lite` (dapat diubah ke `gemini-flash-latest` atau model aktif lain dari Google AI Studio lewat variabel `GEMINI_MODEL` di `backend/.env`)

### Cara Menjalankan Fitur Chatbot
1. Buka [Google AI Studio](https://aistudio.google.com/apikey) dan buat API Key gratis.
2. Masukkan API Key ke file `backend/.env`:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```
3. Restart server FastAPI (`uvicorn main:app --reload`).
4. Klik tombol **AI Assistant** di pojok kanan bawah dashboard.

### Contoh Pertanyaan yang Bisa Dicoba
- *"Tampilkan semua task yang statusnya belum selesai."*
- *"Berapa jumlah task yang sudah selesai?"*
- *"Tugas apa saja yang deadlinenya hari ini?"*
- *"Siapa assignee dari task Integrasi AI Chatbot Gemini?"*

---

## Dokumentasi API & ERD

- **Postman Collection:** [`docs/postman_collection.json`](docs/postman_collection.json)
  - Import file ini ke Postman.
  - Jalankan request **Auth → Login (Get JWT Token)** terlebih dahulu; token JWT akan otomatis tersimpan ke collection variable `{{token}}` untuk seluruh endpoint berikutnya.
- **Swagger UI (Otomatis):** `http://localhost:8000/docs`
- **Entity Relationship Diagram (ERD):**
  - Gambar: [`docs/erd.png`](docs/erd.png)
  - Sumber DBML: [`docs/erd.dbml`](docs/erd.dbml) (bisa dibuka di [dbdiagram.io](https://dbdiagram.io))

![ERD Diagram](docs/erd.png)
