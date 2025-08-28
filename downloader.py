# downloader.py
import time
from typing import Optional

# This simulates a simple key-value store for our mock PDF contents.
MOCK_PDF_CONTENTS = {
    "INV-1001": """
Invoice for flight to London.
Invoice Number: INV-1001
Date: 2023-08-25
Airline: British Airways
Amount: 750.00
GSTIN: 27AABBCC1234Z5
""",
    "INV-1002": """
Invoice for flight to Paris.
Invoice Number: INV-1002
Date: 2023-08-26
Airline: Air France
Amount: 620.50
GSTIN: 27DDXXYY5678Z9
""",
    "INV-1003": """
Invoice for flight to New York.
Invoice Number: INV-1003
Date: 2023-08-27
Airline: American Airlines
Amount: 1100.25
""", # No GSTIN
    "INV-1004": """
Corrupted data.
This invoice cannot be parsed.
"""
}

def simulate_pdf_download(invoice_id: str) -> Optional[str]:
    """
    Simulates downloading a PDF from an airline portal.
    In a real app, this would be an API call to a third-party service.
    """
    time.sleep(1) # Simulate network latency
    return MOCK_PDF_CONTENTS.get(invoice_id)
