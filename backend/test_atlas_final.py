#!/usr/bin/env python
"""Final MongoDB Atlas connection test with compatibility fix"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import sys
import ssl
import certifi

async def test_atlas():
    try:
        print(f"Python version: {sys.version}")
        print("Testing MongoDB Atlas with compatibility settings...")
        
        # Create SSL context with compatibility settings
        ssl_context = ssl.create_default_context(cafile=certifi.where())
        ssl_context.check_hostname = False
        ssl_context.verify_mode = ssl.CERT_NONE
        
        # Connection with all compatibility options
        client = AsyncIOMotorClient(
            'mongodb://itzshamrajsheik_db_user:otVCBNMJTK5cusme@ac-y4inmwi-shard-00-00.wed68o1.mongodb.net:27017,ac-y4inmwi-shard-00-01.wed68o1.mongodb.net:27017,ac-y4inmwi-shard-00-02.wed68o1.mongodb.net:27017/?ssl=true&replicaSet=atlas-wqxu1z-shard-0&authSource=admin&retryWrites=true&w=majority&tlsAllowInvalidCertificates=true',
            serverSelectionTimeoutMS=10000,
            ssl_context=ssl_context
        )
        
        # Test connection
        await client.admin.command('ping')
        
        print("\nSUCCESS! MongoDB Atlas is connected!")
        print("Your backend can now work with Atlas!")
        
        # List databases
        dbs = await client.list_database_names()
        print(f"\nAvailable databases: {dbs}")
        
        client.close()
        return True
        
    except Exception as e:
        print(f"\nConnection failed: {str(e)[:200]}")
        return False

if __name__ == "__main__":
    success = asyncio.run(test_atlas())
    if success:
        print("\nYour backend is ready to run with MongoDB Atlas!")
        print("Start it with: python -m uvicorn app.main:app --reload")
    else:
        print("\nAtlas connection still failing. Using local MongoDB is recommended.")
