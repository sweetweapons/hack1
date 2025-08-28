import json
import os
from typing import List, Dict, Any, Optional
# The import below is changed to use an absolute path
from backend import database

def get_passengers() -> List[Dict[str, Any]]:
    """
    Retrieves all passenger records from the database.
    """
    return database.get_passengers_from_db()

def get_passenger(passenger_id: str) -> Optional[Dict[str, Any]]:
    """
    Retrieves a single passenger record by their ID.
    
    Args:
        passenger_id (str): The ID of the passenger to retrieve.
        
    Returns:
        Optional[Dict[str, Any]]: The passenger dictionary, or None if not found.
    """
    passengers = database.get_passengers_from_db()
    for passenger in passengers:
        if passenger['id'] == passenger_id:
            return passenger
    return None