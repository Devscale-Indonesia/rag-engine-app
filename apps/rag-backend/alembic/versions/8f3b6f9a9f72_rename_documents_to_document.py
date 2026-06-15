"""rename documents to document

Revision ID: 8f3b6f9a9f72
Revises: d6dcb538abb5
Create Date: 2026-06-15 14:15:00.000000

"""

from typing import Sequence, Union

from alembic import op


revision: str = "8f3b6f9a9f72"
down_revision: Union[str, Sequence[str], None] = "d6dcb538abb5"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.rename_table("documents", "document")


def downgrade() -> None:
    op.rename_table("document", "documents")
