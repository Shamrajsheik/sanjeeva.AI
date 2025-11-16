#!/usr/bin/env python
"""
Test script to verify backend setup and connections
"""

import asyncio
import sys
from datetime import datetime

# Color codes for terminal output
class Colors:
    GREEN = '\033[92m'
    YELLOW = '\033[93m'
    RED = '\033[91m'
    BLUE = '\033[94m'
    BOLD = '\033[1m'
    END = '\033[0m'

def print_test(name, status, details=""):
    """Print test result"""
    if status == "pass":
        print(f"  {Colors.GREEN}[PASS] {name}{Colors.END} {details}")
    elif status == "warning":
        print(f"  {Colors.YELLOW}[WARN] {name}{Colors.END} {details}")
    elif status == "fail":
        print(f"  {Colors.RED}[FAIL] {name}{Colors.END} {details}")
    else:
        print(f"  {Colors.BLUE}[INFO] {name}{Colors.END} {details}")

async def test_mongodb():
    """Test MongoDB connection"""
    print(f"\n{Colors.BOLD}Testing MongoDB Connection...{Colors.END}")
    
    try:
        from app.config import settings
        from motor.motor_asyncio import AsyncIOMotorClient
        
        print_test("Configuration loaded", "info", f"DB: {settings.DATABASE_NAME}")
        
        # Try to connect
        client = AsyncIOMotorClient(settings.MONGODB_URL, serverSelectionTimeoutMS=5000)
        
        # Test the connection
        await client.admin.command('ping')
        print_test("MongoDB connection", "pass", "Successfully connected!")
        
        # List databases
        dbs = await client.list_database_names()
        print_test("Database access", "pass", f"Found {len(dbs)} databases")
        
        # Check if our database exists
        if settings.DATABASE_NAME in dbs:
            print_test("Target database", "pass", f"'{settings.DATABASE_NAME}' exists")
        else:
            print_test("Target database", "warning", f"'{settings.DATABASE_NAME}' will be created on first write")
        
        client.close()
        return True
        
    except Exception as e:
        error_msg = str(e)
        if "SSL" in error_msg or "TLSV1" in error_msg:
            print_test("MongoDB connection", "fail", "SSL/TLS error")
            print(f"\n  {Colors.YELLOW}This is likely due to Python 3.13 incompatibility.{Colors.END}")
            print(f"  {Colors.YELLOW}Solutions:{Colors.END}")
            print(f"    1. Use Python 3.11 or 3.12 instead")
            print(f"    2. Use local MongoDB: mongodb://localhost:27017")
        else:
            print_test("MongoDB connection", "fail", f"Error: {error_msg}")
        return False

async def test_gemini():
    """Test Gemini AI connection"""
    print(f"\n{Colors.BOLD}Testing Gemini AI...{Colors.END}")
    
    try:
        from app.config import settings
        import google.generativeai as genai
        
        if not settings.GEMINI_API_KEY:
            print_test("Gemini API", "warning", "No API key configured")
            return False
        
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        # Test with a simple prompt
        response = model.generate_content("Say 'Hello Healthcare!'")
        
        if response and response.text:
            print_test("Gemini API", "pass", "Successfully connected!")
            print_test("Response received", "pass", f"Model: gemini-1.5-flash")
            return True
        else:
            print_test("Gemini API", "warning", "Connected but no response")
            return False
            
    except Exception as e:
        print_test("Gemini API", "fail", f"Error: {str(e)}")
        return False

def test_imports():
    """Test critical imports"""
    print(f"\n{Colors.BOLD}Testing Module Imports...{Colors.END}")
    
    modules = {
        'fastapi': 'FastAPI framework',
        'uvicorn': 'ASGI server',
        'motor': 'MongoDB async driver',
        'beanie': 'ODM for MongoDB',
        'passlib': 'Password hashing',
        'jose': 'JWT tokens',
        'pydantic': 'Data validation',
        'google.generativeai': 'Gemini AI'
    }
    
    all_good = True
    for module, description in modules.items():
        try:
            __import__(module)
            print_test(description, "pass", module)
        except ImportError:
            print_test(description, "fail", f"{module} not installed")
            all_good = False
    
    return all_good

def test_environment():
    """Test environment configuration"""
    print(f"\n{Colors.BOLD}Testing Environment Configuration...{Colors.END}")
    
    try:
        from app.config import settings
        import os
        
        # Check Python version
        py_version = f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"
        if sys.version_info.minor == 13:
            print_test("Python version", "warning", f"{py_version} - May have MongoDB SSL issues")
        else:
            print_test("Python version", "pass", py_version)
        
        # Check environment
        print_test("Environment", "info", settings.ENVIRONMENT)
        print_test("Debug mode", "info", str(settings.DEBUG))
        
        # Check .env file
        if os.path.exists(".env"):
            print_test(".env file", "pass", "Found")
        else:
            print_test(".env file", "warning", "Not found - using defaults")
        
        # Check critical settings
        if settings.SECRET_KEY == "dev-secret-key-sanjeeva-pro-2024":
            print_test("Secret key", "warning", "Using default - change for production!")
        else:
            print_test("Secret key", "pass", "Custom key set")
        
        return True
        
    except Exception as e:
        print_test("Configuration", "fail", str(e))
        return False

async def test_api_endpoints():
    """Test if API can be imported and initialized"""
    print(f"\n{Colors.BOLD}Testing API Endpoints...{Colors.END}")
    
    try:
        from app.main import app
        from app.api.v1 import auth, users, appointments, emergency, hospitals, diagnosis
        
        # Check registered routes
        routes = [route.path for route in app.routes]
        
        endpoints = {
            '/api/v1/auth': 'Authentication',
            '/api/v1/users': 'User Management',
            '/api/v1/appointments': 'Appointments',
            '/api/v1/emergency': 'Emergency Services',
            '/api/v1/hospitals': 'Hospital Management',
            '/api/v1/diagnosis': 'AI Diagnosis'
        }
        
        for endpoint, name in endpoints.items():
            if any(endpoint in route for route in routes):
                print_test(name, "pass", endpoint)
            else:
                print_test(name, "fail", f"{endpoint} not found")
        
        return True
        
    except Exception as e:
        print_test("API initialization", "fail", str(e))
        return False

async def main():
    """Run all tests"""
    print(f"\n{Colors.BOLD}{Colors.BLUE}{'='*60}")
    print("   Sanjeeva Pro Backend - Setup Test")
    print(f"{'='*60}{Colors.END}")
    
    results = {
        "Environment": test_environment(),
        "Imports": test_imports(),
        "MongoDB": await test_mongodb(),
        "Gemini AI": await test_gemini(),
        "API Endpoints": await test_api_endpoints()
    }
    
    # Summary
    print(f"\n{Colors.BOLD}Test Summary:{Colors.END}")
    print(f"{'='*60}")
    
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    
    for test, result in results.items():
        status = "PASS" if result else "FAIL"
        color = Colors.GREEN if result else Colors.RED
        print(f"  {test:20} {color}{status}{Colors.END}")
    
    print(f"{'='*60}")
    print(f"Results: {passed}/{total} tests passed")
    
    if passed == total:
        print(f"\n{Colors.GREEN}{Colors.BOLD}[SUCCESS] All tests passed! Your backend is ready to run.{Colors.END}")
        print(f"\nStart the server with: {Colors.BLUE}python -m uvicorn app.main:app --reload{Colors.END}")
    elif results["MongoDB"] == False and sys.version_info.minor == 13:
        print(f"\n{Colors.YELLOW}{Colors.BOLD}[WARNING] MongoDB connection failed due to Python 3.13{Colors.END}")
        print(f"\n{Colors.BOLD}Recommended Actions:{Colors.END}")
        print(f"1. Install Python 3.11 or 3.12")
        print(f"2. Or use local MongoDB instead of Atlas")
        print(f"3. Or try the app with mock data (frontend only)")
    else:
        print(f"\n{Colors.YELLOW}{Colors.BOLD}[WARNING] Some tests failed. Please check the errors above.{Colors.END}")

if __name__ == "__main__":
    asyncio.run(main())
