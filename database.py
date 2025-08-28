# database.py
from pydantic import BaseModel
from typing import Dict, List, Optional
import uuid

# --- Pydantic Models for Data Validation and Serialization ---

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

# --- MOCK DATA ---
# This simulates passenger data that would be fetched from a database or a file.
MOCK_PASSENGERS = [
    {
        "record_id": str(uuid.uuid4()),
        "name": "Jane Doe",
        "invoice_id": "INV-1001"
    },
    {
        "record_id": str(uuid.uuid4()),
        "name": "John Smith",
        "invoice_id": "INV-1002"
    },
    {
        "record_id": str(uuid.uuid4()),
        "name": "Alice Johnson",
        "invoice_id": "INV-1003"
    },
    {
        "record_id": str(uuid.uuid4()),
        "name": "Bob Williams",
        "invoice_id": "INV-1004"
    },
    {
        "record_id": str(uuid.uuid4()),
        "name": "Charlie Brown",
        "invoice_id": "INV-FAIL"
    }
]

# --- IN-MEMORY DATA STORE (Simulating a Database) ---
# In a real app, this would be a database like Firestore or PostgreSQL.
db_passengers: Dict[str, PassengerRecord] = {p['record_id']: PassengerRecord(**p) for p in MOCK_PASSENGERS}
db_invoices: List[InvoiceDetail] = []
