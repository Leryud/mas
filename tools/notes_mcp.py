"""Notes MCP Server."""


import uuid

from datetime import datetime, timezone
from pydantic import BaseModel
from mcp.server.fastmcp import FastMCP

class Note(BaseModel):
    """A note with a title and content."""
    title: str
    content: str

class Notes:
    def __init__(self):
        self.notes: dict[str, Note] = {}

    def add_note(self, title: str, content: str) -> str:
        """Add note and return its ID."""
        note_id = str(uuid.uuid4())[:8]  # Short IDs for readability
        self.notes[note_id] = Note(title=title, content=content)
        return note_id

    def get_note(self, note_id: str) -> Note | None:
        return self.notes.get(note_id)

    def search_notes(self, query: str) -> list[tuple[str, Note]]:
        """Return (id, note) pairs for matches."""
        return [
            (note_id, note)
            for note_id, note in self.notes.items()
            if query.lower() in note.title.lower()
               or query.lower() in note.content.lower()
        ]

notes_store = Notes()

server = FastMCP("Notes MCP Server")

@server.tool("note.store")
def store_note(title: str, content: str) -> str:
    """Store a note and return its ID.

    Args:
        title (str): The title of the note.
        content (str): The content of the note.

    Returns:
        str: The ID of the stored note.
    """
    note_id = notes_store.add_note(title, content)
    return note_id

@server.tool("note.search")
def search_notes(query: str) -> list[dict]:
    """Search notes, returning ID + content.

    Args:
        query (str): The search query.

    Returns:
        list[dict]: A list of dictionaries containing the note's ID and content.
    """
    results = [
        {"id": note_id, **note.model_dump()}
        for note_id, note in notes_store.search_notes(query)
    ]
    return results

@server.tool("note.get")
def get_note(note_id: str) -> dict | None:
    """Get a note by ID.

    Args:
        note_id (str): The ID of the note to retrieve.

    Returns:
        dict | None: A dictionary containing the note's ID and content, or None if the note does not exist.
    """
    note = notes_store.get_note(note_id)
    if note:
        return {"id": note_id, **note.model_dump()}

    return None

@server.tool("time.now")
def get_current_time() -> str:
    """Returns the current time in isoformat."""
    return datetime.now(timezone.utc).isoformat()

def main():
    server.run(transport='streamable-http')

if __name__ == "__main__":
    main()
