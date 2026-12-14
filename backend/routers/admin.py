"""Admin-only: platform stats, user table, and one user's profile + activity."""

from fastapi import APIRouter, Depends, HTTPException

from lib.auth import IN_ENV, effective_role, require_role
from lib.db import db
from models.career import AdminStats, AdminUser, AdminUserDetail
from routers.career import load_history

router = APIRouter(prefix="/admin", dependencies=[Depends(require_role("admin"))])


def _admin_user(doc: dict) -> AdminUser:
    return AdminUser(
        user_id=doc["user_id"],
        name=doc.get("name", ""),
        email=doc.get("email", ""),
        role=effective_role(doc.get("role")),
        created_at=doc.get("created_at", ""),
    )


@router.get("/stats", response_model=AdminStats)
async def stats():
    return AdminStats(
        total_users=await db.users.count_documents(IN_ENV),
        total_resumes=await db.resumes.count_documents({}),
        total_matches=await db.matches.count_documents({}),
    )


@router.get("/users", response_model=list[AdminUser])
async def users():
    docs = await db.users.find(IN_ENV, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return [_admin_user(d) for d in docs]


@router.get("/users/{user_id}", response_model=AdminUserDetail)
async def user_detail(user_id: str):
    doc = await db.users.find_one({"user_id": user_id, **IN_ENV}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="User not found")
    return AdminUserDetail(profile=_admin_user(doc), history=await load_history(user_id))
