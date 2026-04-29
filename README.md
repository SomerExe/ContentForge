# ContentForge

ContentForge is a web-based content creation studio inspired by tools like Canva and CapCut.  
It allows users to create social media visuals, manage projects, export designs, and use AI-assisted content generation.

The project is built as a full-stack application with a modern frontend editor, .NET backend API, PostgreSQL database, Docker-based infrastructure, JWT authentication, and project persistence.

---

## Purpose

The goal of ContentForge is to provide a productivity-focused design tool where users can quickly create visual content such as:

- Instagram posts
- Stories
- YouTube thumbnails
- Banners
- Promotional visuals
- AI-generated marketing templates

This project was developed to test and demonstrate modern software engineering practices including:

- Full-stack architecture
- Component-based frontend design
- REST API development
- JWT authentication
- Dockerized backend services
- PostgreSQL persistence
- Project-based data ownership
- AI-assisted content workflow

---

## Tech Stack

### Frontend

- Next.js
- React
- TypeScript
- Konva
- React Konva
- CSS

### Backend

- .NET Web API
- Minimal APIs
- JWT Authentication
- PBKDF2 password hashing
- PostgreSQL
- Npgsql

### Infrastructure

- Docker
- Docker Compose
- PostgreSQL container
- Adminer database UI

---

## Features

### Editor

- Canvas-based design editor
- Add text
- Add rectangle
- Add circle
- Add line
- Upload images
- Drag elements
- Resize elements
- Rotate elements
- Change opacity
- Change colors
- Change borders
- Change font family
- Bold / italic / underline text
- Text alignment
- Letter spacing
- Line height
- Text shadow
- Grid view
- Snap to grid
- Object alignment
- Layer list
- Bring forward / send backward
- Duplicate elements
- Delete elements

### Templates

- Coffee promo
- Big sale
- Fitness campaign
- Startup pitch
- Event announcement

### Export

- PNG export
- JPEG export
- PDF print/export flow

### Project Management

- Save project to backend
- Load project from backend
- Project library
- Project thumbnails
- Duplicate project
- Delete project
- Local autosave fallback

### Authentication

- Register
- Login
- JWT-based authentication
- User-specific projects
- Logout

### AI Assistant

Current AI assistant is a backend mock system.

It supports:

- Caption generation
- Hashtag generation
- Template generation based on prompt keywords

Example prompts:

```txt
kahve dukkani kampanyasi
fitness kampanyasi
indirim postu
startup tanitim gorseli