#!/usr/bin/env python
"""Test MongoDB Atlas connection with Python 3.10"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import sys

async def test_atlas():
    try:
        print(f"Python version: {sys.version}")
        print("Connecting to MongoDB Atlas...")
        
        client = AsyncIOMotorClient(
            'mongodb+srv://itzshamrajsheik_db_user:otVCBNMJTK5cusme@sanjeevaai-cluster.wed68o1.mongodb.net/?retryWrites=true&w=majority',
            serverSelectionTimeoutMS=10000
        )
        
        # Test connection
        await client.admin.command('ping')
        
        print("\n[SUCCESS] MongoDB Atlas is connected!")
        print("Database connection working perfectly with Python 3.10!")
        
        # List databases
        dbs = await client.list_database_names()
        print(f"\nAvailable databases: {dbs}")
        
        client.close()
        return True
        
    except Exception as e:
        print(f"\n[FAILED] Connection failed: {e}")
        return False

if __name__ == "__main__":
    success = asyncio.run(test_atlas())
    if success:
        print("\n[READY] Your backend is ready to run with MongoDB Atlas!")
        print("Start it with: python -m uvicorn app.main:app --reload")
    else:
        print("\n[WARNING] Connection failed. Checking error...")
