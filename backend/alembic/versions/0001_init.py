"""initial tables

Revision ID: 0001_init
Revises: 
Create Date: 2025-11-11
"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import UUID


# revision identifiers, used by Alembic.
revision = '0001_init'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        'users',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column('email', sa.String(255), nullable=False, unique=True),
        sa.Column('hashed_password', sa.String(512), nullable=False),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default=sa.text('true')),
        sa.Column('role', sa.String(50), nullable=False, server_default='user'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index('ix_users_email', 'users', ['email'])

    op.create_table(
        'assets',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column('symbol', sa.String(50), nullable=False, unique=True),
        sa.Column('name', sa.String(255), nullable=False),
        sa.Column('currency', sa.String(10), nullable=False, server_default='USD'),
    )
    op.create_index('ix_assets_symbol', 'assets', ['symbol'])

    op.create_table(
        'portfolios',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column('name', sa.String(255), nullable=False),
        sa.Column('owner_id', UUID(as_uuid=True), sa.ForeignKey('users.id', ondelete='SET NULL'), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=True),
    )

    op.create_table(
        'quotes',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column('asset_id', UUID(as_uuid=True), sa.ForeignKey('assets.id', ondelete='CASCADE'), nullable=False),
        sa.Column('ts', sa.DateTime(timezone=True), nullable=False),
        sa.Column('price', sa.Float(), nullable=False),
        sa.Column('volume', sa.Float(), nullable=True),
        sa.UniqueConstraint('asset_id', 'ts', name='uq_asset_ts'),
    )
    op.create_index('ix_quotes_asset_id', 'quotes', ['asset_id'])
    op.create_index('ix_quotes_ts', 'quotes', ['ts'])

    op.create_table(
        'operations',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column('portfolio_id', UUID(as_uuid=True), sa.ForeignKey('portfolios.id', ondelete='CASCADE'), nullable=False),
        sa.Column('asset_id', UUID(as_uuid=True), sa.ForeignKey('assets.id', ondelete='CASCADE'), nullable=False),
        sa.Column('type', sa.String(10), nullable=False),
        sa.Column('quantity', sa.Float(), nullable=False),
        sa.Column('price', sa.Float(), nullable=False),
        sa.Column('ts', sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index('ix_operations_portfolio_id', 'operations', ['portfolio_id'])
    op.create_index('ix_operations_asset_id', 'operations', ['asset_id'])
    op.create_index('ix_operations_ts', 'operations', ['ts'])

    op.create_table(
        'results',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column('portfolio_id', UUID(as_uuid=True), sa.ForeignKey('portfolios.id', ondelete='CASCADE'), nullable=False),
        sa.Column('month', sa.Date(), nullable=False),
        sa.Column('pnl', sa.Float(), nullable=False),
        sa.UniqueConstraint('portfolio_id', 'month', name='uq_portfolio_month'),
    )


def downgrade() -> None:
    op.drop_table('results')
    op.drop_index('ix_operations_ts', table_name='operations')
    op.drop_index('ix_operations_asset_id', table_name='operations')
    op.drop_index('ix_operations_portfolio_id', table_name='operations')
    op.drop_table('operations')
    op.drop_index('ix_quotes_ts', table_name='quotes')
    op.drop_index('ix_quotes_asset_id', table_name='quotes')
    op.drop_table('quotes')
    op.drop_table('portfolios')
    op.drop_index('ix_assets_symbol', table_name='assets')
    op.drop_table('assets')
    op.drop_index('ix_users_email', table_name='users')
    op.drop_table('users')