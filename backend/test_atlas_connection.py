import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

async def test_connection():
    try:
        # Get connection string from environment
        mongodb_url = os.getenv("MONGODB_URL")
        database_name = os.getenv("DATABASE_NAME", "sanjeeva_ai")
        
        print(f"Testing connection to MongoDB Atlas...")
        print(f"Database: {database_name}")
        print(f"Connection string: {mongodb_url[:50]}...")  # Show partial URL for security
        
        # Create client with SSL bypass for Python 3.11+ compatibility
        # Add tlsAllowInvalidCertificates to the connection string if not present
        if "tlsAllowInvalidCertificates" not in mongodb_url:
            if "?" in mongodb_url:
                mongodb_url += "&tlsAllowInvalidCertificates=true"
            else:
                mongodb_url += "?tlsAllowInvalidCertificates=true"
        
        client = AsyncIOMotorClient(
            mongodb_url,
            serverSelectionTimeoutMS=5000,
            connectTimeoutMS=5000,
            tlsAllowInvalidCertificates=True
        )
        
        # Test ping
        print("Attempting to ping MongoDB Atlas...")
        await client.admin.command('ping')
        print("SUCCESS: Successfully connected to MongoDB Atlas!")
        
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
            print(f"WARNING: Database '{database_name}' will be created on first write")
        
        client.close()
        print("\nSUCCESS: Connection test completed successfully!")
        
    except Exception as e:
        print(f"ERROR: Connection failed: {e}")
        print("\nTroubleshooting steps:")
        print("1. Check your IP is whitelisted in MongoDB Atlas")
        print("   - Go to MongoDB Atlas Dashboard")
        print("   - Click on 'Network Access'")
        print("   - Add your current IP or 0.0.0.0/0 for development")
        print("2. Verify your username and password are correct")
        print("3. Ensure the cluster is active and running")
        print("4. Try installing: pip install 'pymongo[srv]' dnspython")

if __name__ == "__main__":
    print("MongoDB Atlas Connection Test")
    print("=" * 50)
    asyncio.run(test_connection())
