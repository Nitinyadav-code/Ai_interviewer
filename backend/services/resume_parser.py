import pypdf
import docx
import io
from fastapi import UploadFile

class ResumeParser:
    @staticmethod
    async def parse_pdf(file_content: bytes) -> str:
        try:
            pdf_file = io.BytesIO(file_content)
            reader = pypdf.PdfReader(pdf_file)
            text = ""
            for page in reader.pages:
                text += page.extract_text() + "\n"
            return text
        except Exception as e:
            print(f"Error parsing PDF: {e}")
            return ""

    @staticmethod
    async def parse_docx(file_content: bytes) -> str:
        try:
            docx_file = io.BytesIO(file_content)
            doc = docx.Document(docx_file)
            text = ""
            for paragraph in doc.paragraphs:
                text += paragraph.text + "\n"
            return text
        except Exception as e:
            print(f"Error parsing DOCX: {e}")
            return ""

    @staticmethod
    async def parse_text(file_content: bytes) -> str:
        try:
            return file_content.decode("utf-8")
        except Exception as e:
             print(f"Error parsing text: {e}")
             return ""

    @staticmethod
    async def parse_file(file: UploadFile) -> str:
        content = await file.read()
        filename = file.filename.lower()
        
        if filename.endswith(".pdf"):
            return await ResumeParser.parse_pdf(content)
        elif filename.endswith(".docx"):
            return await ResumeParser.parse_docx(content)
        elif filename.endswith(".txt"):
            return await ResumeParser.parse_text(content)
        else:
            return ""
