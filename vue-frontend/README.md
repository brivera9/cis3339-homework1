# CIS 3339 Homework 1

## Project Overview

A student, course, and enrollment management application
built using Vue 3, Express.js, and MongoDB.

## Technologies Used

- Vue 3 Composition API
- Vue Router
- Pinia
- Axios
- Vite
- Node.js
- Express.js
- MongoDB Community Edition
- Mongoose

## Required Software

- Node.js 25.6.1 or a compatible version
- npm
- MongoDB Community Edition
- Git

## Installation and Setup

### 1. Clone the repository

git clone https://github.com/brivera9/cis3339-homework1.git

cd cis3339-homework1

### 2. Start MongoDB

Ensure the local MongoDB service is running on port 27017.

### 3. Configure the backend

The backend/.env file contains:

MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000

The database, collections, and indexes are initialized
automatically. No manual database setup or data import
is required.

### 4. Install backend dependencies

cd backend
npm ci

### 5. Install frontend dependencies and build

cd ../vue-frontend
npm ci
npm run build

### 6. Start the application

cd ../backend
node server.js

### 7. Access the application

Open http://127.0.0.1:3000 in a web browser.

## Application Features

### Student Management

- Add students
- Search students by name
- Display student information
- Delete students
- Prevent duplicate student IDs
- Validate required fields

### Course Management

- Add courses
- Display available courses
- Delete courses
- Prevent duplicate course IDs

### Enrollment Management

- Enroll existing students in existing courses
- Prevent duplicate enrollments
- Display students enrolled in a selected course
- Automatically remove associated enrollments when
  a student or course is deleted

## Database

The application uses three MongoDB collections:

- students
- courses
- enrollments

Data is stored persistently in MongoDB.

## Repository

https://github.com/brivera9/cis3339-homework1