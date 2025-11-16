#!/usr/bin/env python
"""
MongoDB Atlas Connection Fix Script
Tests different connection methods to find one that works
"""

import asyncio
import sys
import os
from motor.motor_asyncio import AsyncIOMotorClient

# Your MongoDB Atlas connection string
MONGODB_URL = "mongodb+srv://itzshamrajsheik_db_user:otVCBNMJTK5cusme@sanjeevaai-cluster.wed68o1.mongodb.net/?retryWrites=true&w=majority"

async def test_connections():
    print("Testing MongoDB Atlas connection methods...\n")
    
    # Method 1: Standard connection string with DNS seedlist
    print("1. Testing with DNS seedlist (mongodb+srv)...")
    try:
        client = AsyncIOMotorClient(MONGODB_URL)
        await client.admin.command('ping')
        print("   ✅ SUCCESS with DNS seedlist!")
        client.close()
        return True
    except Exception as e:
        print(f"   ❌ Failed: {str(e)[:100]}")
    
    # Method 2: Direct connection without DNS seedlist
    print("\n2. Testing with direct connection string...")
    direct_url = "mongodb://itzshamrajsheik_db_user:otVCBNMJTK5cusme@ac-y4inmwi-shard-00-00.wed68o1.mongodb.net:27017,ac-y4inmwi-shard-00-01.wed68o1.mongodb.net:27017,ac-y4inmwi-shard-00-02.wed68o1.mongodb.net:27017/?ssl=true&replicaSet=atlas-wqxu1z-shard-0&authSource=admin&retryWrites=true&w=majority"
    try:
        client = AsyncIOMotorClient(direct_url)
        await client.admin.command('ping')
        print("   ✅ SUCCESS with direct connection!")
        client.close()
        return True
    except Exception as e:
        print(f"   ❌ Failed: {str(e)[:100]}")
    
    # Method 3: With TLS options disabled (less secure, for testing)
    print("\n3. Testing with TLS certificate validation disabled...")
    insecure_url = MONGODB_URL + "&tls=true&tlsAllowInvalidCertificates=true"
    try:
        client = AsyncIOMotorClient(
            insecure_url,
            serverSelectionTimeoutMS=5000,
            tlsAllowInvalidCertificates=True
        )
        await client.admin.command('ping')
        print("   ✅ SUCCESS with TLS validation disabled!")
        print("\n   ⚠️  This works but is less secure. Use for development only.")
        client.close()
        return True
    except Exception as e:
        print(f"   ❌ Failed: {str(e)[:100]}")
    
    # Method 4: Using older TLS version
    print("\n4. Testing with TLS 1.2 explicitly...")
    import ssl
    ssl_context = ssl.create_default_context()
    ssl_context.minimum_version = ssl.TLSVersion.TLSv1_2
    ssl_context.maximum_version = ssl.TLSVersion.TLSv1_2
    
    try:
        client = AsyncIOMotorClient(
            MONGODB_URL,
            ssl_context=ssl_context,
            serverSelectionTimeoutMS=5000
        )
        await client.admin.command('ping')
        print("   ✅ SUCCESS with TLS 1.2!")
        client.close()
        return True
    except Exception as e:
        print(f"   ❌ Failed: {str(e)[:100]}")
    
    print("\n" + "="*60)
    print("All connection methods failed.")
    print("\nRecommended solutions:")
    print("1. Install and use local MongoDB (easiest)")
    print("2. Downgrade pymongo: pip install pymongo==3.12.3")
    print("3. Use Python 3.10 or earlier")
    print("4. Contact MongoDB Atlas support for cluster-specific issues")
    
    return False

async def main():
    print("="*60)
    print("MongoDB Atlas Connection Diagnostic Tool")
    print("="*60)
    print(f"\nPython version: {sys.version}")
    print(f"Testing connection to MongoDB Atlas...\n")
    
    success = await test_connections()
    
    if success:
        print("\n✅ Connection successful! Update your .env with the working method.")
    else:
        print("\n❌ Could not establish connection to MongoDB Atlas.")
        print("\nTry this alternative:")
        print("1. Install MongoDB locally:")
        print("   https://www.mongodb.com/try/download/community")
        print("2. Update .env:")
        print("   MONGODB_URL=mongodb://localhost:27017")
        print("   DATABASE_NAME=sanjeeva_pro")

if __name__ == "__main__":
    asyncio.run(main())
