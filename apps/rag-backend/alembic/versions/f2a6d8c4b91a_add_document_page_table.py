"""add document page table

Revision ID: f2a6d8c4b91a
Revises: 8f3b6f9a9f72
Create Date: 2026-06-15 15:35:00.000000

"""

from typing import Sequence, Union
from pathlib import Path

import sqlalchemy as sa
import sqlmodel  # noqa: F401  (referenced by sqlmodel.sql.sqltypes.AutoString)
from alembic import op


revision: str = "f2a6d8c4b91a"
down_revision: Union[str, Sequence[str], None] = "8f3b6f9a9f72"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "documentpage",
        sa.Column("id", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("document_id", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.Column("page_number", sa.Integer(), nullable=False),
        sa.Column("path", sqlmodel.sql.sqltypes.AutoString(), nullable=False),
        sa.ForeignKeyConstraint(["document_id"], ["document.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_documentpage_document_id",
        "documentpage",
        ["document_id"],
        unique=False,
    )

    connection = op.get_bind()
    rows = connection.execute(
        sa.text("SELECT id, path, total_pages FROM document WHERE total_pages > 0")
    ).mappings()
    for row in rows:
        document_id = str(row["id"])
        storage_dir = Path(str(row["path"])).parent.parent
        total_pages = int(row["total_pages"])
        for page_number in range(total_pages):
            connection.execute(
                sa.text(
                    """
                    INSERT INTO documentpage (id, document_id, page_number, path)
                    VALUES (:id, :document_id, :page_number, :path)
                    """
                ),
                {
                    "id": f"doc-{document_id}-page-{page_number}",
                    "document_id": document_id,
                    "page_number": page_number,
                    "path": str(storage_dir / "ocr" / document_id / f"page_{page_number}.md"),
                },
            )


def downgrade() -> None:
    op.drop_index("ix_documentpage_document_id", table_name="documentpage")
    op.drop_table("documentpage")
