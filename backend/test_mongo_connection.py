#!/usr/bin/env python
"""MongoDB Atlas connection test with Python 3.13 compatibility"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import sys
import ssl
import certifi
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

async def test_connection():
    try:
        print(f"Python version: {sys.version}")
        print("=" * 60)
        
        # Get connection details from environment
        # Using local MongoDB for testing
        mongodb_url = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
        database_name = os.getenv("DATABASE_NAME", "sanjeeva_pro")
        
        # Detect if using Atlas or local
        is_atlas = "mongodb+srv://" in mongodb_url or "mongodb.net" in mongodb_url
        
        if is_atlas:
            print(f"Testing connection to MongoDB Atlas...")
        else:
            print(f"Testing connection to Local MongoDB...")
        print(f"Database: {database_name}")
        print(f"URL: {mongodb_url}")
        
        print("Creating MongoDB client...")
        
        # Different settings for Atlas vs Local
        if is_atlas:
            # Add compatibility parameters for Atlas
            if "tlsAllowInvalidCertificates" not in mongodb_url:
                if "?" in mongodb_url:
                    mongodb_url += "&tlsAllowInvalidCertificates=true"
                else:
                    mongodb_url += "?tlsAllowInvalidCertificates=true"
            
            client = AsyncIOMotorClient(
                mongodb_url,
                serverSelectionTimeoutMS=10000,
                connectTimeoutMS=10000,
                tlsAllowInvalidCertificates=True
            )
        else:
            # Simple connection for local MongoDB
            client = AsyncIOMotorClient(
                mongodb_url,
                serverSelectionTimeoutMS=5000,
                connectTimeoutMS=5000
            )
        
        # Test ping
        print("Attempting to ping MongoDB...")
        await client.admin.command('ping')
        print("SUCCESS: Successfully connected to MongoDB!")
        
        # List databases
        print("\nListing databases...")
        dbs = await client.list_database_names()
        print(f"Available databases: {dbs}")
        
        # Check if our database exists
        if database_name in dbs:
            print(f"SUCCESS: Database '{database_name}' exists")
            
            # List collections
            db = client[database_name]
            collections = await db.list_collection_names()
            print(f"Collections in '{database_name}': {collections}")
        else:
            print(f"INFO: Database '{database_name}' will be created on first write")
        
        client.close()
        print("\nSUCCESS: Connection test completed successfully!")
        print("Your backend should now be able to connect to MongoDB!")
        
    except Exception as e:
        print(f"ERROR: Connection failed")
        print(f"Error details: {e}")
        print("\nTroubleshooting steps:")
        print("1. Check your IP is whitelisted in MongoDB Atlas")
        print("   - Go to MongoDB Atlas Dashboard")
        print("   - Click on 'Network Access'")
        print("   - Add your current IP or 0.0.0.0/0 for development")
        print("2. Verify your username and password are correct")
        print("3. Ensure the cluster is active and running")
        print("4. Check your internet connection")
        
        # Try alternative: local MongoDB
        print("\nAlternative: Use Docker for local MongoDB:")
        print("   docker run -d -p 27017:27017 --name mongodb mongo:latest")
        print("   Then update MONGODB_URL in .env to: mongodb://localhost:27017")

if __name__ == "__main__":
    print("MongoDB Atlas Connection Test")
    print("=" * 60)
    asyncio.run(test_connection())
