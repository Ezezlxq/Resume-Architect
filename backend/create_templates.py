"""
Run this script ONCE to generate the three .docx template files.

    cd backend
    python create_templates.py

It creates:
    backend/templates/consulting.docx
    backend/templates/tech.docx
    backend/templates/minimalist.docx

These files use docxtpl Jinja2 tags like {{ name }}, {% for exp in experiences %}.
"""
from pathlib import Path
from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import copy

TEMPLATES_DIR = Path(__file__).parent / "templates"
TEMPLATES_DIR.mkdir(exist_ok=True)


# ─────────────────────────────────────────────
# Shared helpers
# ─────────────────────────────────────────────

def set_font(run, name="Calibri", size=10, bold=False, color=None):
    run.font.name = name
    run.font.size = Pt(size)
    run.font.bold = bold
    if color:
        run.font.color.rgb = RGBColor(*color)


def set_margins(doc, top=0.6, bottom=0.6, left=0.75, right=0.75):
    section = doc.sections[0]
    section.top_margin = Inches(top)
    section.bottom_margin = Inches(bottom)
    section.left_margin = Inches(left)
    section.right_margin = Inches(right)


def add_paragraph(doc, text="", bold=False, size=10, space_before=0, space_after=2,
                  align=WD_ALIGN_PARAGRAPH.LEFT, color=None, font="Calibri"):
    p = doc.add_paragraph()
    p.alignment = align
    p.paragraph_format.space_before = Pt(space_before)
    p.paragraph_format.space_after = Pt(space_after)
    if text:
        run = p.add_run(text)
        set_font(run, name=font, size=size, bold=bold, color=color)
    return p


def add_horizontal_rule(doc, thickness=1, color="000000"):
    """Adds a bottom border to the last paragraph (acts as a horizontal line)."""
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(2)
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), str(thickness * 4))
    bottom.set(qn("w:space"), "1")
    bottom.set(qn("w:color"), color)
    pBdr.append(bottom)
    pPr.append(pBdr)
    return p


# ─────────────────────────────────────────────
# CONSULTING template  (McKinsey / BCG style)
# ─────────────────────────────────────────────

def build_consulting():
    doc = Document()
    set_margins(doc)

    # ── Header ──
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(1)
    r = p.add_run("{{ name }}")
    set_font(r, name="Garamond", size=18, bold=True)

    p2 = doc.add_paragraph()
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p2.paragraph_format.space_after = Pt(4)
    r2 = p2.add_run("{{ email }}  ·  {{ phone }}{% if linkedin %}  ·  {{ linkedin }}{% endif %}  ·  {{ location }}")
    set_font(r2, name="Garamond", size=9, color=(100, 100, 100))

    add_horizontal_rule(doc, thickness=2)

    # ── Education ──
    add_paragraph(doc, "EDUCATION", bold=True, size=9, space_before=4, space_after=1,
                  color=(0, 0, 0), font="Garamond")
    add_horizontal_rule(doc, thickness=1)

    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(0)
    r = p.add_run("{% for edu in education %}")
    r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

    add_paragraph(doc, "{{ edu.school }}  |  {{ edu.degree }}, {{ edu.major }}  |  {{ edu.period }}{% if edu.gpa %}  |  GPA: {{ edu.gpa }}{% endif %}", size=9.5, font="Garamond")

    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run("{% endfor %}")
    r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

    # ── Experience ──
    add_paragraph(doc, "EXPERIENCE", bold=True, size=9, space_before=4, space_after=1,
                  color=(0, 0, 0), font="Garamond")
    add_horizontal_rule(doc, thickness=1)

    p = doc.add_paragraph()
    r = p.add_run("{% for exp in experiences %}")
    r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

    # Company row
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(3)
    p.paragraph_format.space_after = Pt(0)
    r1 = p.add_run("{{ exp.company }}")
    set_font(r1, name="Garamond", size=10, bold=True)
    r2 = p.add_run("   {{ exp.period }}")
    set_font(r2, name="Garamond", size=9, color=(100, 100, 100))

    # Title row
    p2 = doc.add_paragraph()
    p2.paragraph_format.space_before = Pt(0)
    p2.paragraph_format.space_after = Pt(1)
    r3 = p2.add_run("{{ exp.title }}, {{ exp.location }}")
    set_font(r3, name="Garamond", size=9.5)
    r3.font.italic = True

    # Bullets
    p = doc.add_paragraph()
    r = p.add_run("{% for bullet in exp.bullet_texts %}")
    r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

    bp = doc.add_paragraph(style="List Bullet")
    bp.paragraph_format.left_indent = Inches(0.2)
    bp.paragraph_format.space_after = Pt(1)
    r = bp.add_run("{{ bullet }}")
    set_font(r, name="Garamond", size=9.5)

    p = doc.add_paragraph()
    r = p.add_run("{% endfor %}")
    r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

    p = doc.add_paragraph()
    r = p.add_run("{% endfor %}")
    r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

    # ── Skills ──
    add_paragraph(doc, "SKILLS & CERTIFICATIONS", bold=True, size=9, space_before=4,
                  space_after=1, color=(0, 0, 0), font="Garamond")
    add_horizontal_rule(doc, thickness=1)

    p = doc.add_paragraph()
    r = p.add_run("{% for sg in skills %}")
    r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

    p2 = doc.add_paragraph()
    p2.paragraph_format.space_after = Pt(1)
    rb = p2.add_run("{{ sg.category }}: ")
    set_font(rb, name="Garamond", size=9.5, bold=True)
    rv = p2.add_run("{{ sg.items | join(' · ') }}")
    set_font(rv, name="Garamond", size=9.5)

    p = doc.add_paragraph()
    r = p.add_run("{% endfor %}")
    r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

    path = TEMPLATES_DIR / "consulting.docx"
    doc.save(path)
    print(f"✓ Created {path}")


# ─────────────────────────────────────────────
# TECH template  (clean, skills-forward)
# ─────────────────────────────────────────────

def build_tech():
    doc = Document()
    set_margins(doc, top=0.5, bottom=0.5, left=0.65, right=0.65)

    # Header
    p = doc.add_paragraph()
    r = p.add_run("{{ name }}")
    set_font(r, name="Calibri", size=16, bold=True)
    p.paragraph_format.space_after = Pt(0)

    p2 = doc.add_paragraph()
    r2 = p2.add_run("{{ email }}  |  {{ phone }}{% if linkedin %}  |  {{ linkedin }}{% endif %}  |  {{ location }}")
    set_font(r2, name="Calibri", size=9, color=(80, 80, 80))
    p2.paragraph_format.space_after = Pt(6)

    # Skills first
    add_paragraph(doc, "TECHNICAL SKILLS", bold=True, size=9, space_before=2, space_after=1,
                  color=(30, 30, 30))
    add_horizontal_rule(doc)

    p = doc.add_paragraph()
    r = p.add_run("{% for sg in skills %}")
    r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

    p2 = doc.add_paragraph()
    p2.paragraph_format.space_after = Pt(1)
    rb = p2.add_run("{{ sg.category }}: ")
    set_font(rb, name="Calibri", size=9.5, bold=True)
    rv = p2.add_run("{{ sg.items | join(', ') }}")
    set_font(rv, name="Calibri", size=9.5)

    p = doc.add_paragraph()
    r = p.add_run("{% endfor %}")
    r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

    # Experience
    add_paragraph(doc, "EXPERIENCE", bold=True, size=9, space_before=4, space_after=1,
                  color=(30, 30, 30))
    add_horizontal_rule(doc)

    p = doc.add_paragraph()
    r = p.add_run("{% for exp in experiences %}")
    r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(3)
    p.paragraph_format.space_after = Pt(0)
    r1 = p.add_run("{{ exp.company }}")
    set_font(r1, name="Calibri", size=10, bold=True)
    r2 = p.add_run("  —  {{ exp.title }}")
    set_font(r2, name="Calibri", size=10)
    r3 = p.add_run("    {{ exp.period }}")
    set_font(r3, name="Calibri", size=9, color=(120, 120, 120))

    p = doc.add_paragraph()
    r = p.add_run("{% for bullet in exp.bullet_texts %}")
    r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

    bp = doc.add_paragraph(style="List Bullet")
    bp.paragraph_format.left_indent = Inches(0.2)
    bp.paragraph_format.space_after = Pt(1)
    r = bp.add_run("{{ bullet }}")
    set_font(r, name="Calibri", size=9.5)

    p = doc.add_paragraph()
    r = p.add_run("{% endfor %}")
    r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

    p = doc.add_paragraph()
    r = p.add_run("{% endfor %}")
    r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

    # Education
    add_paragraph(doc, "EDUCATION", bold=True, size=9, space_before=4, space_after=1,
                  color=(30, 30, 30))
    add_horizontal_rule(doc)

    p = doc.add_paragraph()
    r = p.add_run("{% for edu in education %}")
    r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

    add_paragraph(doc, "{{ edu.school }}  ·  {{ edu.degree }} in {{ edu.major }}  ·  {{ edu.period }}", size=9.5)

    p = doc.add_paragraph()
    r = p.add_run("{% endfor %}")
    r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

    path = TEMPLATES_DIR / "tech.docx"
    doc.save(path)
    print(f"✓ Created {path}")


# ─────────────────────────────────────────────
# MINIMALIST template  (max whitespace)
# ─────────────────────────────────────────────

def build_minimalist():
    doc = Document()
    set_margins(doc, top=0.8, bottom=0.8, left=1.0, right=1.0)

    # Header
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    r = p.add_run("{{ name }}")
    set_font(r, name="Arial", size=20, bold=True)
    p.paragraph_format.space_after = Pt(2)

    p2 = doc.add_paragraph()
    r2 = p2.add_run("{{ email }}   {{ phone }}{% if linkedin %}   {{ linkedin }}{% endif %}")
    set_font(r2, name="Arial", size=9, color=(130, 130, 130))
    p2.paragraph_format.space_after = Pt(14)

    for section_title, content_tag, end_tag, row_fn in [
        ("Education", "{% for edu in education %}", "{% endfor %}",
         lambda d: add_paragraph(d, "{{ edu.school }},  {{ edu.degree }} · {{ edu.major }}  ({{ edu.period }})", size=10, font="Arial")),
        ("Experience", "{% for exp in experiences %}", "{% endfor %}", None),
        ("Skills", "{% for sg in skills %}", "{% endfor %}",
         lambda d: add_paragraph(d, "{{ sg.category }}:  {{ sg.items | join(' · ') }}", size=10, font="Arial")),
    ]:
        p = doc.add_paragraph()
        r = p.add_run(section_title.upper())
        set_font(r, name="Arial", size=8, bold=True, color=(150, 150, 150))
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.space_after = Pt(4)

        # thin rule
        add_horizontal_rule(doc, thickness=1, color="CCCCCC")

        p = doc.add_paragraph()
        r = p.add_run(content_tag)
        r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

        if section_title == "Experience":
            # Company + title
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(4)
            p.paragraph_format.space_after = Pt(0)
            r1 = p.add_run("{{ exp.company }}")
            set_font(r1, name="Arial", size=10, bold=True)
            r2 = p.add_run("  ·  {{ exp.title }}  ·  {{ exp.period }}")
            set_font(r2, name="Arial", size=9.5, color=(100, 100, 100))

            p = doc.add_paragraph()
            r = p.add_run("{% for bullet in exp.bullet_texts %}")
            r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

            bp = doc.add_paragraph(style="List Bullet")
            bp.paragraph_format.left_indent = Inches(0.15)
            bp.paragraph_format.space_after = Pt(1)
            r = bp.add_run("{{ bullet }}")
            set_font(r, name="Arial", size=9.5)

            p = doc.add_paragraph()
            r = p.add_run("{% endfor %}")
            r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)
        else:
            row_fn(doc)

        p = doc.add_paragraph()
        r = p.add_run(end_tag)
        r.font.size = Pt(1); r.font.color.rgb = RGBColor(255, 255, 255)

    path = TEMPLATES_DIR / "minimalist.docx"
    doc.save(path)
    print(f"✓ Created {path}")


if __name__ == "__main__":
    print(f"Creating templates in: {TEMPLATES_DIR.resolve()}\n")
    build_consulting()
    build_tech()
    build_minimalist()
    print("\nDone! All 3 templates created.")
