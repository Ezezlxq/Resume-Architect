"""
File text extraction utilities.
Supports: .txt, .md, .pdf, .docx
"""
import io
from fastapi import UploadFile, HTTPException


async def extract_text(file: UploadFile) -> str:
    content = await file.read()
    filename = (file.filename or "").lower()

    if filename.endswith((".txt", ".md")):
        return content.decode("utf-8", errors="replace")

    if filename.endswith(".pdf"):
        return _extract_pdf(content)

    if filename.endswith((".docx", ".doc")):
        return _extract_docx(content)

    # Fallback: try decode as plain text
    try:
        return content.decode("utf-8", errors="replace")
    except Exception:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported file type: {file.filename}",
        )


def _extract_pdf(content: bytes) -> str:
    try:
        from pypdf import PdfReader

        reader = PdfReader(io.BytesIO(content))
        pages = [page.extract_text() or "" for page in reader.pages]
        return "\n".join(pages)
    except ImportError:
        raise HTTPException(
            status_code=500,
            detail="pypdf not installed. Run: pip install pypdf",
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse PDF: {e}")


def _extract_docx(content: bytes) -> str:
    try:
        from docx import Document
        from docx.oxml.ns import qn
        from lxml import etree

        doc = Document(io.BytesIO(content))
        lines = []

        # ── 1. Extract paragraphs ──
        for p in doc.paragraphs:
            if p.text.strip():
                lines.append(p.text)

        # ── 2. Extract text from tables (many resumes use table layouts) ──
        for table in doc.tables:
            for row in table.rows:
                row_texts = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if row_texts:
                    lines.append("  |  ".join(row_texts))

        # ── 3. Extract ALL text boxes (floating + inline) from the XML body ──
        # This catches shapes that doc.paragraphs and doc.inline_shapes miss
        WP_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
        body_xml = doc.element.body
        for txbx in body_xml.iter(qn("w:txbxContent")):
            for p_elem in txbx.findall(qn("w:p")):
                texts = [r.text for r in p_elem.iter(qn("w:t")) if r.text]
                line = "".join(texts).strip()
                if line:
                    lines.append(line)

        # ── 4. Extract headers and footers (name/contact info often lives here) ──
        for section in doc.sections:
            for header_footer in [section.header, section.first_page_header,
                                  section.footer, section.first_page_footer]:
                try:
                    if header_footer and header_footer.is_linked_to_previous is False or header_footer._element is not None:
                        for p in header_footer.paragraphs:
                            if p.text.strip():
                                lines.append(p.text)
                        for table in header_footer.tables:
                            for row in table.rows:
                                row_texts = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                                if row_texts:
                                    lines.append("  |  ".join(row_texts))
                except Exception:
                    pass

        # ── 5. Deduplicate while preserving order ──
        seen = set()
        unique_lines = []
        for line in lines:
            if line not in seen:
                seen.add(line)
                unique_lines.append(line)

        result = "\n".join(unique_lines)
        if not result.strip():
            raise HTTPException(
                status_code=400,
                detail="The DOCX file appears to be empty or uses an unsupported format. "
                       "Please save it as a plain .docx (not .doc) and try again.",
            )
        return result
    except HTTPException:
        raise
    except ImportError:
        raise HTTPException(
            status_code=500,
            detail="python-docx not installed. Run: pip install python-docx",
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse DOCX: {e}")
