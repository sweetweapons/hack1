# pdf_parser.py
from typing import Optional
from schemas import InvoiceDetail

def parse_invoice_data(raw_content: str, record_id: str) -> Optional[InvoiceDetail]:
    """
    Parses a mock PDF's raw content to extract structured data.
    This logic would be much more complex in a real-world scenario.
    """
    try:
        data = {}
        lines = raw_content.strip().split('\n')
        for line in lines:
            if "Invoice Number" in line:
                data['invoice_number'] = line.split(": ")[1]
            elif "Date" in line:
                data['date'] = line.split(": ")[1]
            elif "Airline" in line:
                data['airline'] = line.split(": ")[1]
            elif "Amount" in line:
                data['amount'] = float(line.split(": ")[1])
            elif "GSTIN" in line:
                data['gstin'] = line.split(": ")[1]
        
        # Check if we successfully extracted key fields.
        if "invoice_number" not in data or "amount" not in data:
            raise ValueError("Required fields not found.")

        data['record_id'] = record_id
        return InvoiceDetail(**data)

    except (ValueError, IndexError, KeyError) as e:
        print(f"Error parsing invoice for record {record_id}: {e}")
        return None
