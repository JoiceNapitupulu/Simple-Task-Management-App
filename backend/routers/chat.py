import json
import os
from datetime import date
from pathlib import Path
from dotenv import dotenv_values
from fastapi import APIRouter, Depends, HTTPException, status
from google import genai
from sqlalchemy.orm import Session, joinedload

from auth import get_current_user
from database import get_db
from models import Task, User
from schemas import ChatRequest, ChatResponse

router = APIRouter(prefix="/api/chat", tags=["AI Chatbot"])

ENV_FILE = Path(__file__).resolve().parent.parent / ".env"
PLACEHOLDER_KEY = "YOUR_GEMINI_API_KEY"
DEFAULT_MODEL = "gemini-3.5-flash-lite"


def _get_gemini_config() -> tuple[str, str]:
    file_env = dotenv_values(ENV_FILE) if ENV_FILE.exists() else {}
    file_key = (file_env.get("GEMINI_API_KEY") or "").strip()
    if file_key and file_key != PLACEHOLDER_KEY:
        api_key = file_key
    else:
        api_key = os.getenv("GEMINI_API_KEY", "").strip()

    file_model = (file_env.get("GEMINI_MODEL") or "").strip()
    model_name = file_model or os.getenv("GEMINI_MODEL", DEFAULT_MODEL).strip() or DEFAULT_MODEL
    return api_key, model_name


@router.post("", response_model=ChatResponse)
def chat_with_tasks(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    api_key, model_name = _get_gemini_config()

    if not api_key or api_key == PLACEHOLDER_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "GEMINI_API_KEY belum dikonfigurasi. "
                "Tambahkan API key dari Google AI Studio ke file backend/.env lalu restart server."
            ),
        )

    tasks = (
        db.query(Task)
        .options(joinedload(Task.assignee))
        .order_by(Task.deadline.asc(), Task.id.asc())
        .all()
    )
    users = db.query(User).order_by(User.name.asc()).all()

    tasks_data = [
        {
            "id": t.id,
            "title": t.title,
            "description": t.description,
            "status": t.status,
            "deadline": t.deadline.isoformat(),
            "assignee": t.assignee.name if t.assignee else None,
        }
        for t in tasks
    ]
    users_data = [u.name for u in users]
    today_str = date.today().isoformat()

    prompt = f"""Kamu adalah asisten AI untuk aplikasi Task Management.
Jawab pertanyaan pengguna dalam Bahasa Indonesia yang singkat, jelas, dan rapi.

Aturan penting:
- Jawab HANYA berdasarkan data task dan user di bawah ini. Jangan mengarang data.
- Tanggal hari ini adalah: {today_str}
- "belum selesai" berarti task dengan status "Todo" atau "In Progress".
- "sudah selesai" berarti task dengan status "Done".
- Saat membandingkan deadline (misalnya "hari ini" atau "terlambat"), bandingkan dengan {today_str}.
- Jika ada daftar task, format dengan poin-poin singkat memakai tanda `- ` agar mudah dibaca (sertakan judul, status, deadline, dan assignee). Hindari bintang bersarang yang berantakan.
- Jika pertanyaan di luar data task atau data tidak ditemukan, sampaikan dengan sopan.

Daftar User: {json.dumps(users_data, ensure_ascii=False)}

Data Task (JSON):
{json.dumps(tasks_data, ensure_ascii=False, indent=2)}

Pertanyaan User: {payload.message}
"""

    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=model_name,
            contents=prompt,
        )
        reply = (response.text or "").strip()
        if not reply:
            reply = "Maaf, saya belum bisa menghasilkan jawaban dari data task saat ini."
        return ChatResponse(reply=reply)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Gagal menghubungi Gemini API: {exc}",
        )
