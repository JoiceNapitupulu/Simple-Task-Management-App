from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from auth import get_current_user
from database import get_db
from models import Task, User
from schemas import TaskCreate, TaskResponse, TaskStatusUpdate, TaskUpdate

router = APIRouter(prefix="/api/tasks", tags=["Tasks"])


def _get_task_or_404(task_id: int, db: Session) -> Task:
    task = (
        db.query(Task)
        .options(joinedload(Task.assignee))
        .filter(Task.id == task_id)
        .first()
    )
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task dengan id {task_id} tidak ditemukan.",
        )
    return task


def _ensure_user_exists(user_id: int, db: Session) -> None:
    exists = db.query(User.id).filter(User.id == user_id).first()
    if not exists:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Assignee dengan user id {user_id} tidak ditemukan.",
        )


@router.get("", response_model=List[TaskResponse])
def list_tasks(
    task_status: Optional[str] = Query(default=None, alias="status"),
    assignee_id: Optional[int] = Query(default=None),
    search: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Task).options(joinedload(Task.assignee))

    if task_status:
        query = query.filter(Task.status == task_status)
    if assignee_id is not None:
        query = query.filter(Task.assignee_id == assignee_id)
    if search and search.strip():
        keyword = f"%{search.strip()}%"
        query = query.filter(
            or_(Task.title.ilike(keyword), Task.description.ilike(keyword))
        )

    return query.order_by(Task.deadline.asc(), Task.id.desc()).all()


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return _get_task_or_404(task_id, db)


@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(
    payload: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _ensure_user_exists(payload.assignee_id, db)
    task = Task(**payload.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return _get_task_or_404(task.id, db)


@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: int,
    payload: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = _get_task_or_404(task_id, db)
    updates = payload.model_dump(exclude_unset=True)

    if "assignee_id" in updates and updates["assignee_id"] is not None:
        _ensure_user_exists(updates["assignee_id"], db)

    for key, value in updates.items():
        setattr(task, key, value)

    db.commit()
    db.refresh(task)
    return _get_task_or_404(task.id, db)


@router.patch("/{task_id}/status", response_model=TaskResponse)
def update_task_status(
    task_id: int,
    payload: TaskStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = _get_task_or_404(task_id, db)
    task.status = payload.status
    db.commit()
    db.refresh(task)
    return _get_task_or_404(task.id, db)


@router.delete("/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = _get_task_or_404(task_id, db)
    db.delete(task)
    db.commit()
    return {"message": "Task berhasil dihapus.", "id": task_id}
