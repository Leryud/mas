"""Notes MCP Client tests."""

import asyncio
from pydantic_ai.mcp import MCPServerStreamableHTTP

server = MCPServerStreamableHTTP("http://localhost:8000/mcp")

async def main():
    tools = await server.list_tools()
    for tool in tools:
            print(f"  - {tool.name}: {tool.description}")

asyncio.run(main())
