# app.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Optional
from datetime import date
import json
import uuid
import time
import os

# --- MOCK DATA AND UTILITIES ---

# This simulates a simple key-value store for our mock PDF contents.
# A real application would store these on a file system or cloud storage.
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

# This simulates passenger data that would be fetched from a database or a file.
PASSENGERS = [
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
        "invoice_id": "INV-FAIL" # This will simulate a "Not Found" error
    }
]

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

class SummaryResponse(BaseModel):
    airline_totals: Dict[str, float]
    high_value_invoices: List[InvoiceDetail]

# --- IN-MEMORY DATA STORE (Simulating a Database) ---
# In a real app, this would be a database like Firestore or PostgreSQL.
db_passengers: Dict[str, PassengerRecord] = {p['record_id']: PassengerRecord(**p) for p in PASSENGERS}
db_invoices: List[InvoiceDetail] = []

# --- FASTAPI APPLICATION ---
app = FastAPI()

# --- HELPER FUNCTIONS (Simulating the core logic) ---

def simulate_pdf_download(invoice_id: str) -> Optional[str]:
    """Simulates downloading a PDF from an airline portal."""
    time.sleep(1) # Simulate network latency
    if invoice_id in MOCK_PDF_CONTENTS:
        return MOCK_PDF_CONTENTS[invoice_id]
    return None

def parse_invoice_data(raw_content: str, record_id: str) -> Optional[InvoiceDetail]:
    """Parses a mock PDF's raw content to extract structured data."""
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

# --- API Endpoints ---

@app.get("/api/passengers", response_model=List[PassengerRecord])
def get_passengers():
    """Retrieve all passenger records."""
    return list(db_passengers.values())

@app.get("/api/invoices", response_model=List[InvoiceDetail])
def get_invoices():
    """Retrieve all successfully parsed invoices."""
    return db_invoices

@app.post("/api/download/{record_id}", response_model=PassengerRecord)
def download_invoice(record_id: str):
    """
    Simulates downloading an invoice for a specific passenger record.
    Updates the record's download_status and raw_pdf_content.
    """
    if record_id not in db_passengers:
        raise HTTPException(status_code=404, detail="Record not found")

    record = db_passengers[record_id]
    pdf_content = simulate_pdf_download(record.invoice_id)
    
    if pdf_content:
        record.download_status = "Success"
        record.raw_pdf_content = pdf_content
    else:
        record.download_status = "Not Found"
        record.raw_pdf_content = None
        record.parse_status = "Not Applicable" # Cannot parse if not found

    return record

@app.post("/api/parse/{record_id}", response_model=PassengerRecord)
def parse_invoice(record_id: str):
    """
    Simulates parsing the downloaded PDF for a specific passenger record.
    Updates the record's parse_status and adds to the invoices list if successful.
    """
    if record_id not in db_passengers:
        raise HTTPException(status_code=404, detail="Record not found")

    record = db_passengers[record_id]
    if record.download_status != "Success":
        raise HTTPException(status_code=400, detail="Invoice not downloaded yet.")

    parsed_invoice = parse_invoice_data(record.raw_pdf_content, record_id)

    if parsed_invoice:
        record.parse_status = "Success"
        # Check if the invoice is already in our list to prevent duplicates
        if not any(inv.record_id == parsed_invoice.record_id for inv in db_invoices):
            db_invoices.append(parsed_invoice)
    else:
        record.parse_status = "Error"
    
    return record

@app.get("/api/summary", response_model=SummaryResponse)
def get_summary():
    """
    Provides a summary of parsed invoices, including
    airline-wise totals and high-value invoices.
    """
    airline_totals = {}
    high_value_invoices = []
    
    for invoice in db_invoices:
        # Calculate airline totals
        airline_totals[invoice.airline] = airline_totals.get(invoice.airline, 0) + invoice.amount
        
        # Identify high-value invoices (over $1000)
        if invoice.amount > 1000:
            high_value_invoices.append(invoice)
            
    return SummaryResponse(airline_totals=airline_totals, high_value_invoices=high_value_invoices)

@app.post("/api/flag_review/{record_id}")
def flag_for_review(record_id: str, flag: bool):
    """Toggles the 'Flag for Review' status."""
    if record_id not in db_passengers:
        raise HTTPException(status_code=404, detail="Record not found")
    
    db_passengers[record_id].is_review_flagged = flag
    
    # Also update the parsed invoice if it exists
    for invoice in db_invoices:
        if invoice.record_id == record_id:
            invoice.is_review_flagged = flag
            break
    
    return {"message": "Review flag updated successfully"}

