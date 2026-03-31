"""
Export router: generates a .docx resume directly with python-docx.
No template files needed — the document is built programmatically.
"""
import io
from typing import Optional, Tuple
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

router = APIRouter()


class ExportRequest(BaseModel):
    resume: dict
    template: str = "consulting"


@router.post("/export/docx")
async def export_docx(req: ExportRequest):
    doc = build_document(req.resume, req.template)

    buffer = io.BytesIO()
    doc.save(buffer)
    buffer.seek(0)

    name = req.resume.get("name", "Resume").replace(" ", "_")
    filename = f"{name}_Resume.docx"

    # Use RFC 5987 encoding for non-ASCII filenames (e.g., Chinese names)
    from urllib.parse import quote
    safe_filename = quote(filename)

    return StreamingResponse(
        buffer,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={
            "Content-Disposition": (
                f"attachment; filename=\"Resume.docx\"; "
                f"filename*=UTF-8''{safe_filename}"
            ),
        },
    )


# ── Document builder ──────────────────────────────────────────────────────────

def build_document(resume: dict, template: str) -> Document:
    doc = Document()
    _set_margins(doc)
    _set_default_cjk_font(doc, "SimSun")
    _remove_default_blank_paragraph(doc)

    font_name = "Garamond" if template == "consulting" else "Calibri"

    # ── Header ────────────────────────────────────────────────────────────────
    name_p = doc.add_paragraph()
    name_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    name_p.paragraph_format.space_after = Pt(1)
    _run(name_p, resume.get("name", ""), font_name, 18, bold=True)

    contact_parts = [
        resume.get("email", ""),
        resume.get("phone", ""),
        resume.get("linkedin") or "",
        resume.get("location", ""),
    ]
    contact_str = "  ·  ".join(p for p in contact_parts if p)

    contact_p = doc.add_paragraph()
    contact_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    contact_p.paragraph_format.space_after = Pt(6)
    _run(contact_p, contact_str, font_name, 9, color=(100, 100, 100))

    # ── Education ─────────────────────────────────────────────────────────────
    _section_header(doc, "EDUCATION", font_name)

    for edu in resume.get("education", []):
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(1)
        _run(p, edu.get("school", ""), font_name, 10, bold=True)
        _run(p, f"  |  {edu.get('degree', '')} · {edu.get('major', '')}  |  {edu.get('period', '')}", font_name, 9.5)
        if edu.get("gpa"):
            _run(p, f"  |  GPA: {edu['gpa']}", font_name, 9, color=(100, 100, 100))

        for award in edu.get("awards") or []:
            ap = doc.add_paragraph(style="List Bullet")
            ap.paragraph_format.left_indent = Inches(0.2)
            ap.paragraph_format.space_after = Pt(0)
            _run(ap, award, font_name, 9)

    # ── Experience ────────────────────────────────────────────────────────────
    _section_header(doc, "EXPERIENCE", font_name)

    for exp in resume.get("experiences", []):
        # Company + period
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(4)
        p.paragraph_format.space_after = Pt(0)
        _run(p, exp.get("company", ""), font_name, 10.5, bold=True)
        _run(p, f"    {exp.get('period', '')}", font_name, 9, color=(100, 100, 100))

        # Title + location
        p2 = doc.add_paragraph()
        p2.paragraph_format.space_before = Pt(0)
        p2.paragraph_format.space_after = Pt(2)
        r = p2.add_run(f"{exp.get('title', '')},  {exp.get('location', '')}")
        r.font.name = font_name
        r.font.size = Pt(9.5)
        r.font.italic = True

        # Bullets
        for bullet in exp.get("bullets", []):
            text = bullet.get("text", "")
            if not text:
                continue
            bp = doc.add_paragraph(style="List Bullet")
            bp.paragraph_format.left_indent = Inches(0.2)
            bp.paragraph_format.space_after = Pt(1)
            _run(bp, text, font_name, 9.5)

    # ── Skills ────────────────────────────────────────────────────────────────
    _section_header(doc, "SKILLS & CERTIFICATIONS", font_name)

    for sg in resume.get("skills", []):
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(1)
        _run(p, f"{sg.get('category', '')}: ", font_name, 9.5, bold=True)
        _run(p, "  ·  ".join(sg.get("items", [])), font_name, 9.5)

    return doc


# ── Helpers ───────────────────────────────────────────────────────────────────

def _run(paragraph, text: str, font: str, size: float,
         bold: bool = False, color: Optional[Tuple[int, int, int]] = None):
    r = paragraph.add_run(text)
    r.font.name = font
    r.font.size = Pt(size)
    r.font.bold = bold
    if color:
        r.font.color.rgb = RGBColor(*color)
    # Set East Asian (CJK) font so Chinese characters render correctly
    _set_cjk_font(r, "SimSun")
    return r


def _set_cjk_font(run, cjk_font: str):
    """Set the East Asian font on a run to support Chinese characters.
    Uses SimSun as primary (works in Word on all platforms) with
    STHeiti as fallback for Mac preview."""
    from docx.oxml.ns import qn
    from docx.oxml import OxmlElement
    rPr = run._r.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rPr.insert(0, rFonts)
    # SimSun is embedded in Word on all platforms and renders CJK correctly
    rFonts.set(qn("w:eastAsia"), cjk_font)


def _set_default_cjk_font(doc: Document, cjk_font: str):
    """Set the document-level default East Asian font so Chinese characters
    render correctly even when opened on machines without the run-level font."""
    from docx.oxml.ns import qn
    from docx.oxml import OxmlElement
    # Access the document's theme/fonts or style defaults
    styles_element = doc.styles.element
    rpr_default = styles_element.find(qn("w:docDefaults"))
    if rpr_default is None:
        rpr_default = OxmlElement("w:docDefaults")
        styles_element.insert(0, rpr_default)
    rpr_rpr = rpr_default.find(qn("w:rPrDefault"))
    if rpr_rpr is None:
        rpr_rpr = OxmlElement("w:rPrDefault")
        rpr_default.append(rpr_rpr)
    rpr = rpr_rpr.find(qn("w:rPr"))
    if rpr is None:
        rpr = OxmlElement("w:rPr")
        rpr_rpr.append(rpr)
    rFonts = rpr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rpr.insert(0, rFonts)
    rFonts.set(qn("w:eastAsia"), cjk_font)


def _section_header(doc: Document, title: str, font: str):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(2)
    _run(p, title, font, 8.5, bold=True)
    # Bottom border = thin rule
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), "4")
    bottom.set(qn("w:space"), "1")
    bottom.set(qn("w:color"), "000000")
    pBdr.append(bottom)
    pPr.append(pBdr)


def _set_margins(doc: Document, top=0.7, bottom=0.7, left=0.85, right=0.85):
    section = doc.sections[0]
    section.top_margin = Inches(top)
    section.bottom_margin = Inches(bottom)
    section.left_margin = Inches(left)
    section.right_margin = Inches(right)


def _remove_default_blank_paragraph(doc: Document):
    # python-docx always starts with one empty paragraph — remove it
    if doc.paragraphs:
        p = doc.paragraphs[0]._element
        p.getparent().remove(p)
