"""create applications table

Revision ID: b2c3d4e50002
Revises: a1b2c3d40001
Create Date: 2026-06-16

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import JSONB

revision: str = "b2c3d4e50002"
down_revision: Union[str, None] = "a1b2c3d40001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "applications",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("company_id", sa.Integer(), nullable=False),
        sa.Column("job_title", sa.String(length=255), nullable=False),
        sa.Column("job_description", sa.Text(), nullable=True),
        sa.Column("tech_stack", JSONB(), nullable=True),
        sa.Column("application_date", sa.Date(), nullable=True),
        sa.Column("job_url", sa.String(length=1024), nullable=True),
        sa.Column("application_url", sa.String(length=1024), nullable=True),
        sa.Column("status", sa.String(length=20), server_default="wishlist", nullable=False),
        sa.Column("team_size", sa.Integer(), nullable=True),
        sa.Column("team_structure", sa.Text(), nullable=True),
        sa.Column("salary_expectation", sa.Integer(), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(["company_id"], ["companies.id"], ondelete="RESTRICT"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_applications_id"), "applications", ["id"], unique=False)
    op.create_index(
        op.f("ix_applications_company_id"), "applications", ["company_id"], unique=False
    )


def downgrade() -> None:
    op.drop_index(op.f("ix_applications_company_id"), table_name="applications")
    op.drop_index(op.f("ix_applications_id"), table_name="applications")
    op.drop_table("applications")
