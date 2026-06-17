"""create study tables

Revision ID: e5f6a7b80005
Revises: d4e5f6a70004
Create Date: 2026-06-16

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "e5f6a7b80005"
down_revision: Union[str, None] = "d4e5f6a70004"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "study_topics",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("status", sa.String(length=20), server_default="planned", nullable=False),
        sa.Column("start_date", sa.Date(), nullable=True),
        sa.Column("deadline", sa.Date(), nullable=True),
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
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_study_topics_id"), "study_topics", ["id"], unique=False)

    op.create_table(
        "study_subtopics",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("topic_id", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("status", sa.String(length=20), server_default="planned", nullable=False),
        sa.Column("start_date", sa.Date(), nullable=True),
        sa.Column("deadline", sa.Date(), nullable=True),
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
        sa.ForeignKeyConstraint(["topic_id"], ["study_topics.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_study_subtopics_id"), "study_subtopics", ["id"], unique=False)
    op.create_index(op.f("ix_study_subtopics_topic_id"), "study_subtopics", ["topic_id"], unique=False)

    op.create_table(
        "study_concepts",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("topic_id", sa.Integer(), nullable=False),
        sa.Column("subtopic_id", sa.Integer(), nullable=True),
        sa.Column("term", sa.String(length=500), nullable=False),
        sa.Column("definition", sa.Text(), nullable=False),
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
        sa.ForeignKeyConstraint(["topic_id"], ["study_topics.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["subtopic_id"], ["study_subtopics.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_study_concepts_id"), "study_concepts", ["id"], unique=False)
    op.create_index(op.f("ix_study_concepts_topic_id"), "study_concepts", ["topic_id"], unique=False)
    op.create_index(op.f("ix_study_concepts_subtopic_id"), "study_concepts", ["subtopic_id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_study_concepts_subtopic_id"), table_name="study_concepts")
    op.drop_index(op.f("ix_study_concepts_topic_id"), table_name="study_concepts")
    op.drop_index(op.f("ix_study_concepts_id"), table_name="study_concepts")
    op.drop_table("study_concepts")
    op.drop_index(op.f("ix_study_subtopics_topic_id"), table_name="study_subtopics")
    op.drop_index(op.f("ix_study_subtopics_id"), table_name="study_subtopics")
    op.drop_table("study_subtopics")
    op.drop_index(op.f("ix_study_topics_id"), table_name="study_topics")
    op.drop_table("study_topics")
