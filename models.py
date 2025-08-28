from typing import Optional, List, Dict, Any

# NOTE: The models are kept for type hinting in FastAPI, but the data
# will be handled as dictionaries to match the simplified database.py.

# A simple data class to represent a passenger record
# Using a Dict[str, Any] as the data structure to match database.py
Passenger = Dict[str, Any]

# A data class to represent a parsed invoice
# Using a Dict[str, Any] as the data structure to match database.py
Invoice = Dict[str, Any]