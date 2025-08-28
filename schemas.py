# schemas.py
from pydantic import BaseModel
from typing import List, Dict, Optional

class PassengerRecord(BaseModel):
    record_id: str
    name: str
    invoice_id: str
    download_status: str = "Pending"
    parse_status: str = "Pending"
    raw_pdf_content: Optional[str] = None
    is_review_flagged: bool = False

class InvoiceDetail(BaseModel):
    record_id: str
    invoice_number: str
    date: str
    airline: str
    amount: float
    gstin: Optional[str] = None
    parse_status: str = "Success"
    is_review_flagged: bool = False

class SummaryResponse(BaseModel):
    airline_totals: Dict[str, float]
    high_value_invoices: List[InvoiceDetail]
