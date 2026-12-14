
# ShopFlow - MERN E-commerce Application

ShopFlow is a full-stack e-commerce application built using
MongoDB, Express.js, React.js and Node.js.

## Features

- User registration and login
- JWT authentication
- Product management
- Shopping cart
- Order management
- Razorpay payment integration
- Payment verification and webhooks
- Payment retry functionality
- Dynamic invoice generation
- PDF invoice downloads
- HSN information in invoices

## Tech Stack

- Frontend: React.js, Vite
- Backend: Node.js, Express.js
- Database: MongoDB Atlas
- Authentication: JWT
- Payments: Razorpay
- PDF Generation: PDFKit

## Installation

Clone the repository:

git clone YOUR_REPOSITORY_URL

Install backend dependencies:

cd server
npm install

Install frontend dependencies:

cd ../client
npm install

## Environment Variables

Create your own .env files in the client/server
directories using the required environment variables.

Never commit actual credentials or secrets.

## Running the Project

Start the backend:

cd server
npm run dev

Start the frontend in another terminal:

cd client
npm run dev
