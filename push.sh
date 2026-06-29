#!/bin/bash
echo "🚀 Initializing Git and pushing to GitHub..."
git init
git add .
git commit -m "Initialize DataValidater library and interactive playground"
git branch -M main
git remote add origin https://github.com/Ofc-Pranjal/DataValidator.git
git push -u origin main
echo "✅ Finished!"
