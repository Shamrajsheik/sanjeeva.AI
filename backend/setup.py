#!/usr/bin/env python
"""
Sanjeeva Pro Backend Setup Script
Checks Python version and helps set up the environment
"""

import sys
import subprocess
import os
from pathlib import Path

# Color codes for terminal output
class Colors:
    GREEN = '\033[92m'
    YELLOW = '\033[93m'
    RED = '\033[91m'
    BLUE = '\033[94m'
    BOLD = '\033[1m'
    END = '\033[0m'

def print_header():
    print(f"\n{Colors.BOLD}{Colors.BLUE}{'='*60}")
    print("   Sanjeeva Pro Healthcare Platform - Backend Setup")
    print(f"{'='*60}{Colors.END}\n")

def check_python_version():
    """Check if Python version is compatible"""
    version = sys.version_info
    version_str = f"{version.major}.{version.minor}.{version.micro}"
    
    print(f"{Colors.BOLD}Checking Python Version...{Colors.END}")
    print(f"Current Python version: {version_str}")
    
    if version.major != 3:
        print(f"{Colors.RED}✗ Python 3 is required!{Colors.END}")
        return False
    
    if version.minor == 13:
        print(f"{Colors.YELLOW}⚠ Warning: Python 3.13 detected!{Colors.END}")
        print(f"{Colors.YELLOW}MongoDB Atlas has SSL compatibility issues with Python 3.13.{Colors.END}")
        print(f"{Colors.YELLOW}Recommended: Use Python 3.11 or 3.12{Colors.END}")
        
        response = input("\nDo you want to continue anyway? (y/n): ").lower()
        if response != 'y':
            print(f"\n{Colors.BLUE}To install Python 3.11 or 3.12:{Colors.END}")
            print("1. Download from: https://www.python.org/downloads/")
            print("2. Or use pyenv: pyenv install 3.11.7")
            print("3. Or use conda: conda create -n sanjeeva python=3.11")
            return False
    
    elif version.minor >= 11 and version.minor <= 12:
        print(f"{Colors.GREEN}✓ Python version {version_str} is compatible!{Colors.END}")
    
    elif version.minor < 11:
        print(f"{Colors.RED}✗ Python 3.11+ is required! Current: {version_str}{Colors.END}")
        return False
    
    return True

def check_venv():
    """Check if running in virtual environment"""
    in_venv = hasattr(sys, 'real_prefix') or (hasattr(sys, 'base_prefix') and sys.base_prefix != sys.prefix)
    
    if not in_venv:
        print(f"\n{Colors.YELLOW}⚠ Not running in a virtual environment!{Colors.END}")
        print(f"{Colors.BLUE}Creating virtual environment...{Colors.END}")
        
        try:
            subprocess.run([sys.executable, "-m", "venv", "venv"], check=True)
            print(f"{Colors.GREEN}✓ Virtual environment created!{Colors.END}")
            print(f"\n{Colors.BOLD}Please activate it:{Colors.END}")
            
            if os.name == 'nt':  # Windows
                print(f"   {Colors.BLUE}venv\\Scripts\\activate{Colors.END}")
            else:  # Unix/MacOS
                print(f"   {Colors.BLUE}source venv/bin/activate{Colors.END}")
            
            print(f"\nThen run: {Colors.BLUE}python setup.py{Colors.END}")
            return False
        except Exception as e:
            print(f"{Colors.RED}✗ Failed to create virtual environment: {e}{Colors.END}")
            return False
    
    print(f"{Colors.GREEN}✓ Running in virtual environment{Colors.END}")
    return True

def install_dependencies():
    """Install Python dependencies"""
    print(f"\n{Colors.BOLD}Installing dependencies...{Colors.END}")
    
    try:
        # Upgrade pip first
        subprocess.run([sys.executable, "-m", "pip", "install", "--upgrade", "pip"], check=True)
        
        # Install requirements
        subprocess.run([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"], check=True)
        print(f"{Colors.GREEN}✓ Dependencies installed successfully!{Colors.END}")
        return True
    except Exception as e:
        print(f"{Colors.RED}✗ Failed to install dependencies: {e}{Colors.END}")
        return False

def setup_env_file():
    """Set up .env file from template"""
    env_file = Path(".env")
    env_template = Path("env.template")
    
    if env_file.exists():
        print(f"{Colors.GREEN}✓ .env file already exists{Colors.END}")
        return True
    
    if env_template.exists():
        print(f"{Colors.BLUE}Creating .env file from template...{Colors.END}")
        try:
            with open(env_template, 'r') as src, open(env_file, 'w') as dst:
                dst.write(src.read())
            print(f"{Colors.GREEN}✓ .env file created!{Colors.END}")
            print(f"{Colors.YELLOW}⚠ Please review and update the .env file with your credentials{Colors.END}")
            return True
        except Exception as e:
            print(f"{Colors.RED}✗ Failed to create .env file: {e}{Colors.END}")
            return False
    else:
        print(f"{Colors.YELLOW}⚠ No env.template file found{Colors.END}")
        print(f"{Colors.BLUE}Creating basic .env file...{Colors.END}")
        
        basic_env = """# Copy your MongoDB and API keys here
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=sanjeeva_pro
SECRET_KEY=your-secret-key-here
GEMINI_API_KEY=your-gemini-api-key-here
"""
        try:
            with open(env_file, 'w') as f:
                f.write(basic_env)
            print(f"{Colors.GREEN}✓ Basic .env file created!{Colors.END}")
            print(f"{Colors.YELLOW}⚠ Please update the .env file with your actual credentials{Colors.END}")
            return True
        except Exception as e:
            print(f"{Colors.RED}✗ Failed to create .env file: {e}{Colors.END}")
            return False

def test_imports():
    """Test if all required modules can be imported"""
    print(f"\n{Colors.BOLD}Testing imports...{Colors.END}")
    
    required_modules = [
        'fastapi',
        'uvicorn',
        'motor',
        'beanie',
        'passlib',
        'jose',
        'pydantic',
        'google.generativeai'
    ]
    
    all_good = True
    for module in required_modules:
        try:
            __import__(module)
            print(f"  {Colors.GREEN}✓ {module}{Colors.END}")
        except ImportError:
            print(f"  {Colors.RED}✗ {module} - not found{Colors.END}")
            all_good = False
    
    return all_good

def main():
    print_header()
    
    # Check Python version
    if not check_python_version():
        sys.exit(1)
    
    # Check virtual environment
    if not check_venv():
        sys.exit(1)
    
    # Install dependencies
    if not install_dependencies():
        sys.exit(1)
    
    # Set up .env file
    if not setup_env_file():
        sys.exit(1)
    
    # Test imports
    if not test_imports():
        print(f"\n{Colors.RED}Some modules failed to import. Please check the installation.{Colors.END}")
        sys.exit(1)
    
    print(f"\n{Colors.GREEN}{Colors.BOLD}{'='*60}")
    print("   Setup Complete! Your backend is ready.")
    print(f"{'='*60}{Colors.END}")
    
    print(f"\n{Colors.BOLD}Next steps:{Colors.END}")
    print(f"1. Update .env file with your MongoDB and API credentials")
    print(f"2. Run: {Colors.BLUE}python -m uvicorn app.main:app --reload{Colors.END}")
    print(f"3. Seed database: {Colors.BLUE}python scripts/seed_data.py{Colors.END}")
    print(f"4. Visit API docs: {Colors.BLUE}http://localhost:8000/docs{Colors.END}")
    
    print(f"\n{Colors.BOLD}Default credentials after seeding:{Colors.END}")
    print("  Admin: admin@sanjeevapro.com / Admin@123")
    print("  Doctor: dr.smith@sanjeevapro.com / Doctor@123")
    print("  Patient: john.doe@example.com / Patient@123")

if __name__ == "__main__":
    main()
