import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import json

async def debug_user():
    client = AsyncIOMotorClient('mongodb://localhost:27017')
    db = client['sanjeeva_pro']
    users = db['users']
    
    # Find raj.kumar user
    user = await users.find_one({'email': 'raj.kumar@example.com'})
    
    if user:
        print("User found in database:")
        print("-" * 50)
        
        # Show all fields
        for key, value in user.items():
            if key == 'password_hash':
                print(f"{key}: {value[:20]}... (truncated)")
            elif key == '_id':
                print(f"{key}: {str(value)}")
            else:
                print(f"{key}: {value}")
    else:
        print("User not found")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(debug_user())
