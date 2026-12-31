"""
Database initializer and seed script.

Usage:
    python seed.py

This script will:
1. Automatically create the target PostgreSQL database if it does not exist.
2. Create all SQLAlchemy tables (users, tasks).
3. Insert default users and sample tasks idempotently.
"""

import os
from datetime import date, timedelta
from urllib.parse import urlparse

import psycopg2
from psycopg2 import sql
from dotenv import load_dotenv

load_dotenv()

from auth import hash_password
from database import Base, DATABASE_URL, SessionLocal, engine
from models import Task, User


def ensure_database_exists() -> None:
    parsed = urlparse(DATABASE_URL)
    db_name = (parsed.path or "").lstrip("/")
    if not db_name or not parsed.scheme.startswith("postgres"):
        return

    try:
        conn = psycopg2.connect(
            dbname="postgres",
            user=parsed.username or "postgres",
            password=parsed.password or "",
            host=parsed.hostname or "localhost",
            port=parsed.port or 5432,
        )
        conn.autocommit = True
        with conn.cursor() as cur:
            cur.execute("SELECT 1 FROM pg_database WHERE datname = %s", (db_name,))
            if not cur.fetchone():
                cur.execute(
                    sql.SQL("CREATE DATABASE {}").format(sql.Identifier(db_name))
                )
                print(f"[OK] Database '{db_name}' berhasil dibuat.")
            else:
                print(f"[INFO] Database '{db_name}' sudah ada.")
        conn.close()
    except Exception as exc:
        print(
            f"[ERROR] Gagal terhubung ke PostgreSQL: {exc}\n"
            "Pastikan PostgreSQL berjalan dan DATABASE_URL di backend/.env sudah benar."
        )
        raise SystemExit(1)


def seed_data() -> None:
    ensure_database_exists()
    Base.metadata.create_all(bind=engine)
    print("[OK] Tabel database berhasil disiapkan.")

    db = SessionLocal()
    try:
        default_users = [
            {"name": "Admin", "email": "admin@taskflow.app", "password": "password123"},
            {"name": "Budi Santoso", "email": "budi@taskflow.app", "password": "password123"},
            {"name": "Siti Rahma", "email": "siti@taskflow.app", "password": "password123"},
            {"name": "Andi Wijaya", "email": "andi@taskflow.app", "password": "password123"},
        ]

        users_by_email = {}
        created_users = 0
        for item in default_users:
            user = db.query(User).filter(User.email == item["email"]).first()
            if not user:
                user = User(
                    name=item["name"],
                    email=item["email"],
                    password_hash=hash_password(item["password"]),
                )
                db.add(user)
                db.flush()
                created_users += 1
            users_by_email[item["email"]] = user

        db.commit()
        print(f"[OK] Users siap ({created_users} user baru ditambahkan).")

        if db.query(Task).count() == 0:
            today = date.today()
            sample_tasks = [
                {
                    "title": "Setup Schema Database PostgreSQL",
                    "description": "Merancang tabel users dan tasks beserta relasi foreign key assignee_id.",
                    "status": "Done",
                    "deadline": today - timedelta(days=2),
                    "assignee_id": users_by_email["admin@taskflow.app"].id,
                },
                {
                    "title": "Implementasi Autentikasi JWT",
                    "description": "Membuat endpoint login dan middleware verifikasi Bearer token di FastAPI.",
                    "status": "Done",
                    "deadline": today - timedelta(days=1),
                    "assignee_id": users_by_email["budi@taskflow.app"].id,
                },
                {
                    "title": "Integrasi Halaman Dashboard Task",
                    "description": "Menampilkan daftar task, filter status, dan quick status update di Next.js.",
                    "status": "In Progress",
                    "deadline": today,
                    "assignee_id": users_by_email["siti@taskflow.app"].id,
                },
                {
                    "title": "Membuat Dokumentasi Postman Collection",
                    "description": "Melengkapi semua endpoint API dengan contoh request dan response di Postman.",
                    "status": "Todo",
                    "deadline": today,
                    "assignee_id": users_by_email["andi@taskflow.app"].id,
                },
                {
                    "title": "Integrasi AI Chatbot Gemini",
                    "description": "Menghubungkan endpoint /api/chat ke Google Gemini API untuk tanya jawab data task.",
                    "status": "In Progress",
                    "deadline": today + timedelta(days=1),
                    "assignee_id": users_by_email["budi@taskflow.app"].id,
                },
                {
                    "title": "Finalisasi Diagram ERD & README",
                    "description": "Mengekspor ERD ke format PNG dan menulis panduan menjalankan aplikasi di README.md.",
                    "status": "Todo",
                    "deadline": today + timedelta(days=2),
                    "assignee_id": users_by_email["admin@taskflow.app"].id,
                },
            ]
            for data in sample_tasks:
                db.add(Task(**data))
            db.commit()
            print(f"[OK] {len(sample_tasks)} contoh task berhasil ditambahkan.")
        else:
            print("[INFO] Tabel tasks sudah berisi data, seed task dilewati.")

        print("\nAkun Login Default:")
        for u in default_users:
            print(f"  - {u['name']}: {u['email']} / {u['password']}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_data()
