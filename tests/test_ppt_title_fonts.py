from io import BytesIO
from pathlib import Path
import os
import unittest
from unittest.mock import patch

from PIL import Image, ImageDraw, ImageFont
from pptx import Presentation
from pptx.oxml.ns import qn

import commercial_documents as documents


def title_page(font_file, size=86):
    image = Image.new("RGBA", (900, 500), "white")
    pen = ImageDraw.Draw(image)
    font = ImageFont.truetype(str(Path(os.environ["WINDIR"]) / "Fonts" / font_file), size)
    words = []
    for index, token in enumerate("技术演进"):
        point = (100 + index * (size + 8), 145)
        pen.text(point, token, font=font, fill="#233343")
        box = pen.textbbox(point, token, font=font)
        words.append((token, box))
    return image, words


@unittest.skipUnless(documents._serif_title_font() and documents._editable_fonts(), "requires both Windows typefaces")
class LargeTitleFontTests(unittest.TestCase):
    def test_source_glyphs_decide_typeface_and_small_body_retains_its_weight(self):
        for filename, size, expected in [("simsun.ttc", 86, documents.SERIF_NAME),
                                         ("msyhbd.ttc", 86, documents.FONT_NAME),
                                         ("simsun.ttc", 28, documents.FONT_NAME)]:
            with self.subTest(filename=filename, size=size):
                page, words = title_page(filename, size)
                chosen, bold = documents._large_title_typeface(page, words, True)
                self.assertEqual(chosen, expected)
                if expected == documents.FONT_NAME:
                    self.assertTrue(bold)
                self.assertEqual(documents._large_title_typeface(page, words[:1], False), (documents.FONT_NAME, False))

    def test_reopened_pptx_binds_asian_typeface_and_manual_text_keeps_its_font(self):
        page, words = title_page("simsun.ttc")
        output = BytesIO()
        page.save(output, "PNG")
        source = output.getvalue()
        lines = [[dict(text=text, x=l, y=t, w=r-l, h=b-t) for text, (l,t,r,b) in words]]
        manual = {"text": "人工校对", "x": .54, "y": .76, "w": .40, "h": .21}
        with patch.object(documents, "_run_ocr", return_value=lines):
            result = documents.export_presentation([{"image": source, "textboxes": [manual]}], auto=True)
        deck = Presentation(BytesIO(result))
        titles = {shape.text: shape.text_frame.paragraphs[0].runs[0] for shape in deck.slides[0].shapes if shape.has_text_frame}
        for text, expected in [("技术演进", documents.SERIF_NAME), ("人工校对", documents.FONT_NAME)]:
            run = titles[text]
            self.assertEqual(run.font.name, expected)
            self.assertEqual(run._r.rPr.find(qn("a:ea")).get("typeface"), expected)


if __name__ == "__main__":
    unittest.main()
