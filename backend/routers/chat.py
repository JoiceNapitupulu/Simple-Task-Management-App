import json
import os
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, status
from google import genai
from sqlalchemy.orm import Session, joinedload

from auth import get_current_user
from database import get_db
from models import Task, User
from schemas import ChatRequest, ChatResponse

router = APIRouter(prefix="/api/chat", tags=["AI Chatbot"])


@router.post("", response_model=ChatResponse)
def chat_with_tasks(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    model_name = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip() or "gemini-3.5-flash-lite"

    if not api_key or api_key == "YOUR_GEMINI_API_KEY":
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
- Jika ada daftar task, format dengan poin-poin singkat agar mudah dibaca (sertakan judul, status, deadline, dan assignee).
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
