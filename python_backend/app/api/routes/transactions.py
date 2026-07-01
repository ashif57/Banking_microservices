from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.transaction import TransactionCreate
from app.services import transaction_service

router = APIRouter()
bearer_scheme = HTTPBearer()


@router.get("/")
async def list_transactions(
    account_id: str = Query(None, description="Filter by account ID"),
    limit: int = Query(20, ge=1, le=100),
    skip: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    transactions = await transaction_service.get_transactions(
        db=db,
        user_id=current_user["id"],
        account_id=account_id,
        limit=limit,
        skip=skip,
    )
    return {"transactions": transactions}


@router.post("/", status_code=201)
async def create_transaction(
    body: TransactionCreate,
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    try:
        transaction = await transaction_service.create_transaction(
            db=db,
            data=body,
            user_id=current_user["id"],
            token=credentials.credentials,
        )
        return {"transaction": transaction}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
