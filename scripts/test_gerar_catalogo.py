import unittest
from pathlib import Path

from scripts.gerar_catalogo import parse_pdf


class VittaCatalogImportTests(unittest.TestCase):
    def test_imports_towers_units_areas_and_price_column(self) -> None:
        pdf = Path(__file__).resolve().parents[1] / "docs" / "unidade_vitta.pdf"
        development, warnings = parse_pdf(pdf)

        self.assertEqual(development["name"], "Vitta Ferraz")
        self.assertEqual(len(development["units"]), 420)
        self.assertEqual(warnings, [])

        units = {unit["id"]: unit for unit in development["units"]}
        self.assertEqual(
            units["T1-1301"],
            {
                "id": "T1-1301",
                "block": "Torre 1",
                "unit": "1301",
                "area": 37.52,
                "totalPrice": 250427.09,
            },
        )
        self.assertEqual(units["T1-01"]["totalPrice"], 217000.00)
        self.assertEqual(units["T2-1301"]["block"], "Torre 2")
        self.assertEqual(units["T3-1306"]["area"], 39.00)
        self.assertEqual(units["T3-1306"]["totalPrice"], 258411.96)


if __name__ == "__main__":
    unittest.main()
