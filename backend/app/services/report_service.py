import pandas as pd
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from io import BytesIO


def make_excel_report(rows, columns):
    df = pd.DataFrame(rows, columns=columns)
    buffer = BytesIO()
    with pd.ExcelWriter(buffer, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="Attendance")
    buffer.seek(0)
    return buffer.getvalue()


def make_pdf_report(rows, columns):
    buffer = BytesIO()
    c = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    y = height - 40
    c.setFont("Helvetica-Bold", 14)
    c.drawString(40, y, "Attendance Report")
    y -= 30
    c.setFont("Helvetica", 10)
    header = " | ".join(columns)
    c.drawString(40, y, header)
    y -= 20
    for row in rows:
        if y < 60:
            c.showPage()
            y = height - 40
        c.drawString(40, y, " | ".join(str(item) for item in row))
        y -= 14
    c.save()
    buffer.seek(0)
    return buffer.getvalue()
