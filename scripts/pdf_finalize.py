#!/usr/bin/env python3
"""
ASHFORD ARCHIVE PDF FINALIZER
Reads .cache-dossiers/job.json, merges ASHFORD_ALMANAC.pdf with outline
bookmarks and metadata, AES-256 encrypts every Case Dossier (DOS-01..12) and
Sealed Document (SEAL-01..12) using its exact access code / password, and
writes public/dossiers/manifest.json (without leaking passwords).
"""

import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path
from pypdf import PdfReader, PdfWriter


def finalize(job_path: str) -> None:
    with open(job_path, "r", encoding="utf-8") as f:
        job = json.load(f)

    out_almanac = Path(job["almanacOutPdfPath"])
    out_almanac.parent.mkdir(parents=True, exist_ok=True)

    # 1. Merge combined ASHFORD_ALMANAC.pdf with bookmarks for every volume
    almanac_writer = PdfWriter()
    almanac_volumes_meta = []
    page_cursor = 0

    for part in job["almanacParts"]:
        reader = PdfReader(part["rawPdfPath"])
        num_pages = len(reader.pages)
        for page in reader.pages:
            almanac_writer.add_page(page)

        bookmark_title = f"{part['reference']} — {part['title']}"
        almanac_writer.add_outline_item(bookmark_title, page_cursor)
        if part["id"] != "ALM-COVER":
            almanac_volumes_meta.append(
                {
                    "id": part["id"],
                    "reference": part["reference"],
                    "title": part["title"],
                    "startPage": page_cursor + 1,
                    "pageCount": num_pages,
                }
            )
        page_cursor += num_pages

    almanac_writer.add_metadata(
        {
            "/Title": "The Ashford City Almanac (Vol. 1-20)",
            "/Author": "Ashford Municipal Archives — THE DETECTIVE FILES",
            "/Subject": "Public Investigation Reference Compendium",
            "/Creator": "THE DETECTIVE FILES Dossier Pipeline",
        }
    )

    with open(out_almanac, "wb") as f:
        almanac_writer.write(f)

    almanac_size = os.path.getsize(out_almanac)

    # 2. Finalize & AES-256 encrypt individual Dossiers & Sealed Documents
    docs_meta = []
    for doc in job["singleDocs"]:
        reader = PdfReader(doc["rawPdfPath"])
        writer = PdfWriter()
        num_pages = len(reader.pages)
        for page in reader.pages:
            writer.add_page(page)

        writer.add_outline_item(f"{doc['reference']} — {doc['title']}", 0)
        writer.add_metadata(
            {
                "/Title": f"{doc['reference']} - {doc['titleEn']}",
                "/Author": "Ashford Municipal Archives — THE DETECTIVE FILES",
                "/Subject": f"Classification: {doc['classification']}",
                "/Creator": "THE DETECTIVE FILES Dossier Pipeline",
            }
        )

        password = doc.get("password")
        encrypted = False
        if password:
            writer.encrypt(user_password=password, algorithm="AES-256")
            encrypted = True

        out_path = Path(doc["outPdfPath"])
        out_path.parent.mkdir(parents=True, exist_ok=True)
        with open(out_path, "wb") as f:
            writer.write(f)

        docs_meta.append(
            {
                "id": doc["id"],
                "reference": doc["reference"],
                "collection": doc["collection"],
                "classification": doc["classification"],
                "caseId": doc.get("caseId"),
                "title": doc["title"],
                "file": out_path.name,
                "encrypted": encrypted,
                "pageCount": num_pages,
                "sizeBytes": os.path.getsize(out_path),
            }
        )

    # 3. Write public/dossiers/manifest.json (zero plaintext passwords!)
    manifest = {
        "schemaVersion": 1,
        "contentHash": job["contentHash"],
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "almanac": {
            "file": out_almanac.name,
            "title": "The Ashford City Almanac (Vol. 1–20)",
            "encrypted": False,
            "pageCount": page_cursor,
            "sizeBytes": almanac_size,
            "volumes": almanac_volumes_meta,
        },
        "documents": docs_meta,
    }

    manifest_path = Path(job["manifestPath"])
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print(
        f"[pdf_finalize] Generated {out_almanac.name} ({page_cursor}p, {almanac_size // 1024} KB) "
        f"+ {len(docs_meta)} encrypted PDFs + {manifest_path.name}"
    )


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: pdf_finalize.py <job.json>", file=sys.stderr)
        sys.exit(2)
    finalize(sys.argv[1])
