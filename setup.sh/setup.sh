#!/bin/bash

echo "🚀 Creating MIRZA Ecosystem Project Structure..."

# Create main directory
mkdir -p mirza-ecosystem
cd mirza-ecosystem

# Create folder structure
mkdir -p styles js contracts typescript nextjs/app nextjs/components react/src/components config public/images

echo "📁 Folder structure created successfully!"

# Create basic files
touch .env .env.example .gitignore vite.config.js package.json

echo "📄 Basic files created!"

echo "✅ Setup complete! Now add the file contents manually."