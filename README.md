# TaskFlow - Collaborative Task Management Platform

A full-featured Trello clone with real-time collaboration, AI-powered features, and drag-and-drop functionality.

## 🚀 Features

### Core Functionality

- **User Authentication** - JWT-based registration and login
- **Board Management** - Create, edit, and delete project boards
- **Lists & Cards** - Organize tasks in customizable lists
- **Drag & Drop** - Move cards between lists
- **Real-time Collaboration** - Live updates across multiple users using Socket.io

### Advanced Features

- **AI-Powered Checklists** - Generate task breakdowns using OpenRouter AI
- **Color Labels** - Visual organization with color-coded tags
- **Card Details** - Rich card information with descriptions, labels, and checklists
- **Board Sharing** - Share boards via unique links
- **Activity Tracking** - Monitor all board changes in real-time

## 🛠️ Tech Stack

### Frontend

- React 19 with TypeScript
- Zustand (State Management)
- React Router (Navigation)
- @hello-pangea/dnd (Drag & Drop)
- Tailwind CSS + DaisyUI (Styling)
- Socket.io Client (Real-time)
- Axios (API calls)

### Backend

- Node.js + Express
- MongoDB + Mongoose
- Socket.io (WebSocket)
- JWT Authentication
- bcryptjs (Password hashing)
- OpenRouter AI Integration

## 📦 Installation

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- OpenRouter API key (free at https://openrouter.ai)

### Backend Setup

```bash
# Inside root directory

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Add your credentials to .env:
# PORT=5900
# MONGO_URI=mongodb://localhost:27017/taskflow
# JWT_SECRET=your_secret_key
# OPENROUTER_API_KEY=your_openrouter_key

# Start MongoDB locally with:
# mongod
# Or use MongoDB Atlas instead, which I recommend

# Run server
npm run dev
```

### Frontend Setup

```bash
cd taskflow-frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

The application will be available at:

- Frontend: http://localhost:5173
- Backend: http://localhost:5900

## 🎯 Usage

1. **Register/Login** - Create an account or login
2. **Create Board** - Click "Create Board" on dashboard
3. **Add Lists** - Create columns (To Do, In Progress, Done)
4. **Add Cards** - Create tasks within lists
5. **Drag & Drop** - Move cards between lists
6. **AI Checklist** - Click "✨ Generate Checklist" in card details
7. **Share Board** - Click "Share" to invite collaborators
8. **Real-time** - Open board in multiple browsers to see live updates

## 📁 Project Structure

```
taskflow/
├── taskflow-backend/
│   ├── models/          # MongoDB schemas
│   ├── controllers/     # Business logic
│   ├── routes/          # API endpoints
│   ├── middleware/      # Auth & validation
│   ├── config/          # Database config
│   └── index.js         # Server entry
│
└── taskflow-frontend/
    ├── src/
    │   ├── components/  # React components
    │   ├── pages/       # Page components
    │   ├── store/       # Zustand stores
    │   ├── services/    # API services
    │   └── types/       # TypeScript types
    └── package.json
```

## 🔑 Key Features Demonstration

### Real-time Collaboration

- Open board in 2 browser windows
- Edit/move cards in one window
- See instant updates in other window

### AI Integration

- Create a card with title: "Build user authentication"
- Open card details
- Click "✨ Generate Checklist with AI"
- AI generates relevant subtasks

### Drag & Drop

- Create multiple lists
- Add cards to lists
- Drag cards between lists smoothly

### Environment Variables

Ensure all environment variables are set in production:

- `MONGO_URI`
- `JWT_SECRET`
- `OPENROUTER_API_KEY`

## 🎨 Design Decisions

- **Zustand**: Simpler state management with less boilerplate
- **DaisyUI**: Rapid UI development with Tailwind
- **OpenRouter**: Flexible AI integration with multiple model options

## 📝 Future Enhancements

- File attachments on cards
- Due date reminders
- Advanced filtering and search
- Mobile app (React Native)
- Email notifications
- Card templates
- Time tracking

## Made By Akshay More
