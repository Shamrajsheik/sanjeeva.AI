import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from app.utils.security import verify_password
from datetime import datetime

async def test_login():
    client = AsyncIOMotorClient('mongodb://localhost:27017')
    db = client['sanjeeva_pro']
    users = db['users']
    
    email = 'raj.kumar@example.com'
    password = 'Patient@123'
    
    print(f"Testing login for: {email}")
    print("-" * 50)
    
    # Find user
    user = await users.find_one({"$or": [
        {"username": email},
        {"email": email}
    ]})
    
    if not user:
        print("ERROR: User not found")
        return
    
    print(f"User found: {user['email']}")
    print(f"Username: {user['username']}")
    print(f"Role: {user['role']}")
    print(f"Active: {user.get('is_active', True)}")
    print(f"Locked until: {user.get('locked_until', None)}")
    
    # Check if locked
    locked_until = user.get('locked_until')
    if locked_until and locked_until > datetime.utcnow():
        print(f"ERROR: Account is locked until {locked_until}")
        return
    
    # Verify password
    password_hash = user.get('password_hash')
    if not password_hash:
        print("ERROR: No password hash found")
        return
    
    print(f"\nVerifying password...")
    is_valid = verify_password(password, password_hash)
    
    if is_valid:
        print("SUCCESS: Password is correct!")
        print("Login would succeed")
    else:
        print("ERROR: Password verification failed")
        print(f"Provided password: {password}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(test_login())
