#!/bin/bash

# MMS-LRT Backend Setup Script
# This script automates the complete setup of the MMS-LRT backend

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check if PostgreSQL is running
check_postgresql() {
    if command_exists systemctl; then
        if systemctl is-active --quiet postgresql; then
            return 0
        else
            return 1
        fi
    elif command_exists brew; then
        if brew services list | grep -q "postgresql.*started"; then
            return 0
        else
            return 1
        fi
    else
        # Try to connect to PostgreSQL
        if command_exists psql; then
            if psql -U postgres -c "SELECT 1;" >/dev/null 2>&1; then
                return 0
            fi
        fi
        return 1
    fi
}

# Function to create .env file
create_env_file() {
    if [ ! -f .env ]; then
        print_status "Creating .env file..."
        
        # Get database credentials
        read -p "Enter PostgreSQL username (default: postgres): " DB_USER
        DB_USER=${DB_USER:-postgres}
        
        read -s -p "Enter PostgreSQL password: " DB_PASSWORD
        echo
        
        read -p "Enter database name (default: meeting_db): " DB_NAME
        DB_NAME=${DB_NAME:-meeting_db}
        
        read -p "Enter database host (default: localhost): " DB_HOST
        DB_HOST=${DB_HOST:-localhost}
        
        read -p "Enter database port (default: 5432): " DB_PORT
        DB_PORT=${DB_PORT:-5432}
        
        # Generate JWT secret
        JWT_SECRET=$(openssl rand -base64 32 2>/dev/null || echo "mms-lrt-super-secret-jwt-key-2024")
        
        cat > .env << EOF
# Database Configuration
DATABASE_URL="postgresql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}"

# JWT Configuration
JWT_SECRET="${JWT_SECRET}"

# Server Configuration
PORT=3001
BASE_URL="http://localhost:3001"

# Environment
NODE_ENV=development

# Optional: Logging
LOG_LEVEL=debug
EOF
        
        print_success "Created .env file"
    else
        print_warning ".env file already exists"
    fi
}

# Function to setup database
setup_database() {
    print_status "Setting up database..."
    
    # Check if database exists
    if psql -U postgres -lqt | cut -d \| -f 1 | grep -qw meeting_db; then
        print_warning "Database 'meeting_db' already exists"
        read -p "Do you want to reset the database? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            print_status "Dropping existing database..."
            dropdb -U postgres meeting_db 2>/dev/null || true
            print_status "Creating new database..."
            createdb -U postgres meeting_db
        fi
    else
        print_status "Creating database 'meeting_db'..."
        createdb -U postgres meeting_db
    fi
    
    # Create user if not exists
    print_status "Setting up database user..."
    sudo -u postgres psql -c "CREATE USER meeting_user WITH PASSWORD 'meeting123';" 2>/dev/null || true
    sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE meeting_db TO meeting_user;" 2>/dev/null || true
    sudo -u postgres psql -c "ALTER USER meeting_user CREATEDB;" 2>/dev/null || true
    
    print_success "Database setup completed"
}

# Function to install dependencies
install_dependencies() {
    print_status "Installing Node.js dependencies..."
    
    if [ ! -f package-lock.json ]; then
        npm install
    else
        npm ci
    fi
    
    print_success "Dependencies installed"
}

# Function to setup Prisma
setup_prisma() {
    print_status "Setting up Prisma..."
    
    # Generate Prisma client
    npx prisma generate
    
    # Run migrations
    npx prisma migrate dev --name init
    
    print_success "Prisma setup completed"
}

# Function to seed database
seed_database() {
    print_status "Seeding database with initial data..."
    
    npm run seed
    
    print_success "Database seeded successfully"
}

# Function to create upload directories
create_upload_dirs() {
    print_status "Creating upload directories..."
    
    mkdir -p uploads/images
    chmod 755 uploads/images
    
    print_success "Upload directories created"
}

# Function to create test user
create_test_user() {
    print_status "Creating test user..."
    
    node scripts/createUserWithData.js
    
    print_success "Test user created"
}

# Function to create additional users
create_additional_users() {
    print_status "Creating additional users..."
    
    # Create users with different roles
    print_status "Creating users with different roles..."
    node scripts/createUserWithData.js --multiple
    
    print_success "Additional users created"
}

# Function to create test data
create_test_data() {
    print_status "Creating test data..."
    
    # Create test data (rooms, facilities, locations)
    node scripts/createUserWithData.js --test-data
    
    print_success "Test data created"
}

# Function to test the setup
test_setup() {
    print_status "Testing the setup..."
    
    # Test database connection
    if npx prisma db pull >/dev/null 2>&1; then
        print_success "Database connection test passed"
    else
        print_error "Database connection test failed"
        return 1
    fi
    
    # Test server startup
    print_status "Testing server startup..."
    timeout 10s npm start >/dev/null 2>&1 &
    SERVER_PID=$!
    sleep 3
    
    if curl -s http://localhost:3001/test >/dev/null 2>&1; then
        print_success "Server startup test passed"
        kill $SERVER_PID 2>/dev/null || true
    else
        print_error "Server startup test failed"
        kill $SERVER_PID 2>/dev/null || true
        return 1
    fi
}

# Function to display setup summary
display_summary() {
    echo
    echo "=========================================="
    echo "🎉 MMS-LRT Backend Setup Complete!"
    echo "=========================================="
    echo
    echo "📋 Setup Summary:"
    echo "   ✅ Dependencies installed"
    echo "   ✅ Database configured"
    echo "   ✅ Prisma setup completed"
    echo "   ✅ Database seeded"
    echo "   ✅ Upload directories created"
    echo "   ✅ Test user created"
    echo
    echo "🚀 Next Steps:"
    echo "   1. Start the server: npm run dev"
    echo "   2. Test the API: curl http://localhost:3001/test"
    echo "   3. Login with test credentials:"
    echo "      NIPP: 123321"
    echo "      Password: admin123"
    echo
    echo "📚 Documentation:"
    echo "   - README.md - Complete documentation"
    echo
    echo "🔧 Useful Commands:"
    echo "   npm run dev          - Start development server"
    echo "   npm start           - Start production server"
    echo "   npm run seed        - Reseed database"
    echo "   npx prisma studio   - Open database GUI"
    echo "   npm run user:create - Create additional users"
    echo "   npm run user:create:multiple - Create multiple users"
    echo "   npm run user:create:test-data - Create test data"
    echo
}

# Main setup function
main() {
    echo "🚀 MMS-LRT Backend Setup Script"
    echo "================================"
    echo
    
    # Check prerequisites
    print_status "Checking prerequisites..."
    
    if ! command_exists node; then
        print_error "Node.js is not installed. Please install Node.js first."
        exit 1
    fi
    
    if ! command_exists npm; then
        print_error "npm is not installed. Please install npm first."
        exit 1
    fi
    
    if ! command_exists psql; then
        print_error "PostgreSQL is not installed. Please install PostgreSQL first."
        exit 1
    fi
    
    if ! check_postgresql; then
        print_error "PostgreSQL is not running. Please start PostgreSQL first."
        exit 1
    fi
    
    print_success "Prerequisites check passed"
    
    # Setup steps
    create_env_file
    setup_database
    install_dependencies
    setup_prisma
    seed_database
    create_upload_dirs
    create_test_user
    
    # Ask for additional setup
    read -p "Do you want to create additional users with different roles? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        create_additional_users
    fi
    
    read -p "Do you want to create test data (rooms, facilities, locations)? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        create_test_data
    fi
    
    # Test setup
    if test_setup; then
        display_summary
    else
        print_error "Setup test failed. Please check the logs above."
        exit 1
    fi
}

# Run main function
main "$@" 