import unittest
from collections import Counter
from pathlib import Path

from scripts.gerar_catalogo import parse_pdf


class VittaCatalogImportTests(unittest.TestCase):
    def test_imports_printed_price_rows_without_expanding_grouped_units(self) -> None:
        pdf = Path(__file__).resolve().parents[1] / "docs" / "unidade_vitta.pdf"
        development, warnings = parse_pdf(pdf)

        self.assertEqual(development["name"], "Vitta Ferraz")
        self.assertEqual(len(development["units"]), 66)
        self.assertEqual(
            Counter(unit["block"] for unit in development["units"]),
            {"Torre 1": 23, "Torre 2": 22, "Torre 3": 21},
        )
        self.assertEqual(warnings, [])

        units = {unit["id"]: unit for unit in development["units"]}
        self.assertEqual(
            units["T1-linha-01"],
            {
                "id": "T1-linha-01",
                "block": "Torre 1",
                "unit": "Andar 13 · final 1;2;5;6;9;10",
                "displayName": (
                    "Torre 1 · Andar 13 · Final 1;2;5;6;9;10 · TIPO · Vaga CARRO"
                ),
                "area": 37.52,
                "totalPrice": 250427.09,
            },
        )
        self.assertIn("Andar 10:12", units["T1-linha-04"]["unit"])
        self.assertEqual(units["T2-linha-01"]["block"], "Torre 2")
        self.assertEqual(units["T3-linha-02"]["area"], 39.00)
        self.assertEqual(units["T3-linha-02"]["totalPrice"], 258411.96)


if __name__ == "__main__":
    unittest.main()
