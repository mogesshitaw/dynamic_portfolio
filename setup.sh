#!/bin/bash

# Create main project directory
mkdir portfolio-platform
cd portfolio-platform

echo "🚀 Setting up Full Stack Portfolio Platform"

# Setup Frontend
echo "📦 Setting up Next.js Frontend..."
npx create-next-app@latest frontend --typescript --tailwind --eslint --app
cd frontend

# Install frontend dependencies
echo "📥 Installing frontend dependencies..."
npm install axios @tanstack/react-query @reduxjs/toolkit react-redux
npm install socket.io-client
npm install date-fns @hookform/resolvers react-hook-form zod
npm install next-auth @auth/prisma-adapter

# Install shadcn
npx shadcn-ui@latest init -y
npx shadcn-ui@latest add button input card dialog toast avatar dropdown-menu tabs

cd ..

# Setup Backend
echo "🔧 Setting up Node.js Express Backend..."
mkdir backend
cd backend

# Initialize backend
npm init -y

# Install backend dependencies
echo "📥 Installing backend dependencies..."
npm install express cors helmet morgan dotenv
npm install @prisma/client prisma
npm install bcryptjs jsonwebtoken
npm install socket.io
npm install ioredis bull
npm install aws-sdk multer multer-s3
npm install express-validator
npm install express-rate-limit rate-limit-redis
npm install nodemailer
npm install winston
npm install uuid
npm install cookie-parser

# Install dev dependencies
npm install -D typescript @types/node
npm install -D @types/express @types/cors @types/helmet @types/morgan
npm install -D @types/bcryptjs @types/jsonwebtoken
npm install -D @types/multer @types/multer-s3
npm install -D @types/nodemailer @types/uuid @types/cookie-parser
npm install -D nodemon ts-node jest @types/jest supertest

# Create TypeScript config
cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
EOF

# Create directory structure
mkdir -p src/{config,controllers,middleware,models,routes,services,utils,jobs,types}
mkdir prisma
mkdir tests

# Initialize Prisma
npx prisma init

cd ..

echo "✅ Setup complete!"
echo "📁 Project structure created successfully"
echo ""
echo "Next steps:"
echo "1. cd frontend && npm run dev  # Start Next.js"
echo "2. cd backend && npm run dev    # Start Express"
echo "3. Configure your .env files in both directories"