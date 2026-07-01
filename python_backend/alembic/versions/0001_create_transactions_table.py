"""create transactions table

Revision ID: 0001
Revises:
Create Date: 2024-01-01
"""
from alembic import op
import sqlalchemy as sa

revision = '0001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        'transactions',
        sa.Column('id',            sa.String(36),      primary_key=True),
        sa.Column('account_id',    sa.String(36),      nullable=False),
        sa.Column('user_id',       sa.String(36),      nullable=False),
        sa.Column('type',          sa.String(20),      nullable=False),
        sa.Column('amount',        sa.Numeric(18, 2),  nullable=False),
        sa.Column('balance_after', sa.Numeric(18, 2),  nullable=False),
        sa.Column('description',   sa.Text(),          nullable=True),
        sa.Column('status',        sa.String(20),      server_default='completed'),
        sa.Column('created_at',    sa.DateTime(timezone=True), server_default=sa.text('now()')),
    )
    op.create_index('ix_transactions_user_id',    'transactions', ['user_id'])
    op.create_index('ix_transactions_account_id', 'transactions', ['account_id'])


def downgrade() -> None:
    op.drop_table('transactions')
