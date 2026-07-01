import json
from datetime import datetime, timezone

import httpx
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.redis_client import get_redis
from app.models.transaction import Transaction, TransactionCreate

CACHE_TTL = 30  # seconds — short TTL; balances change frequently


def _cache_key(user_id: str, account_id: str | None) -> str:
    return f"txns:{user_id}:{account_id or 'all'}"


async def get_transactions(
    db: AsyncSession,
    user_id: str,
    account_id: str | None = None,
    limit: int = 20,
    skip: int = 0,
):
    # Only cache the first page with no filter — avoid cache explosion
    use_cache = skip == 0 and limit <= 20
    key = _cache_key(user_id, account_id)

    if use_cache:
        r = await get_redis()
        cached = await r.get(key)
        if cached:
            return json.loads(cached)

    stmt = (
        select(Transaction)
        .where(Transaction.user_id == user_id)
        .order_by(desc(Transaction.created_at))
        .offset(skip)
        .limit(limit)
    )
    if account_id:
        stmt = stmt.where(Transaction.account_id == account_id)

    result = await db.execute(stmt)
    rows = result.scalars().all()
    data = [_to_dict(row) for row in rows]

    if use_cache:
        r = await get_redis()
        await r.setex(key, CACHE_TTL, json.dumps(data, default=str))

    return data


async def create_transaction(
    db: AsyncSession,
    data: TransactionCreate,
    user_id: str,
    token: str,
) -> dict:
    delta = data.amount if data.type == "deposit" else -data.amount

    # Call Account Service to update balance (with row-level lock on Postgres side)
    async with httpx.AsyncClient() as client:
        resp = await client.patch(
            f"{settings.ACCOUNT_SERVICE_URL}/api/accounts/{data.account_id}/balance",
            json={"amount": delta},
            headers={"Authorization": f"Bearer {token}"},
            timeout=10.0,
        )

    if resp.status_code != 200:
        raise ValueError(resp.json().get("message", "Balance update failed"))

    balance_after = float(resp.json()["account"]["balance"])

    tx = Transaction(
        account_id=data.account_id,
        user_id=user_id,
        type=data.type,
        amount=data.amount,
        balance_after=balance_after,
        description=data.description or "",
        status="completed",
        created_at=datetime.now(timezone.utc),
    )
    db.add(tx)
    await db.flush()   # get the generated id before commit
    await db.refresh(tx)

    # Invalidate transaction cache for this user
    r = await get_redis()
    await r.delete(_cache_key(user_id, None))
    await r.delete(_cache_key(user_id, data.account_id))

    return _to_dict(tx)


def _to_dict(tx: Transaction) -> dict:
    return {
        "id":            tx.id,
        "account_id":    tx.account_id,
        "user_id":       tx.user_id,
        "type":          tx.type,
        "amount":        float(tx.amount),
        "balance_after": float(tx.balance_after),
        "description":   tx.description,
        "status":        tx.status,
        "created_at":    tx.created_at.isoformat(),
    }
