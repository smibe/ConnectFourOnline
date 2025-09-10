# Connect Four Game

## Overview

This is a real-time multiplayer Connect Four game built with a React frontend and Express backend. Players can create game rooms, invite others, and play Connect Four with live updates via WebSocket connections. The game features a modern UI built with shadcn/ui components and includes game state management, player matching, and real-time communication.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, built using Vite for fast development and optimized builds
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management and caching
- **UI Components**: shadcn/ui component library with Radix UI primitives and Tailwind CSS for styling
- **Real-time Communication**: WebSocket connection for live game updates and player interactions

### Backend Architecture
- **Framework**: Express.js with TypeScript for the REST API and WebSocket server
- **Game Logic**: Server-side Connect Four game engine with move validation and win detection
- **Storage**: In-memory storage implementation with interface for future database integration
- **WebSocket Server**: Built-in WebSocket server for real-time game updates and room management

### Data Storage Solutions
- **Current**: In-memory storage using Maps for users and game rooms
- **Configured**: Drizzle ORM with PostgreSQL schema ready for production database
- **Database Schema**: Users table with aliases, game rooms table with player references and JSON game state

### Authentication and Authorization
- **User System**: Simple alias-based user creation without passwords
- **Session Management**: Local storage for user ID and alias persistence
- **Room Access**: Public room joining via room ID sharing

### Real-time Features
- **WebSocket Integration**: Bidirectional communication for game moves, player joining, and room state updates
- **Game State Synchronization**: Live board updates, turn management, and game completion notifications
- **Connection Management**: Automatic reconnection with exponential backoff for network resilience

### Game Engine
- **Board Representation**: 6x7 grid with integer values (0=empty, 1=player1, 2=player2)
- **Move Validation**: Column bounds checking and gravity-based piece placement
- **Win Detection**: Four-in-a-row checking across horizontal, vertical, and diagonal directions
- **Game States**: Waiting for players, active gameplay, and finished game management

### UI/UX Design
- **Responsive Design**: Mobile-first approach with Tailwind CSS breakpoints
- **Component System**: Reusable UI components for game board, player cards, and modals
- **Theme Support**: CSS variables for consistent theming and dark mode support
- **Interactive Elements**: Click-to-play game board with visual feedback for valid moves

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18 with TypeScript, React Query for data fetching
- **Build Tools**: Vite for development and production builds, ESBuild for server bundling
- **Routing**: Wouter for lightweight client-side navigation

### UI and Styling
- **Component Library**: Radix UI primitives for accessible UI components
- **Styling**: Tailwind CSS for utility-first styling with custom design system
- **Icons**: Lucide React for consistent iconography
- **Typography**: Google Fonts integration (Inter, DM Sans, Fira Code, Geist Mono)

### Backend Services
- **Database**: Neon Database serverless PostgreSQL (configured but not actively used)
- **ORM**: Drizzle ORM for type-safe database operations
- **Validation**: Zod for runtime type validation and schema definition

### Development Tools
- **Replit Integration**: Vite plugin for Replit development environment support
- **Error Handling**: Runtime error overlay for development debugging
- **Code Analysis**: Cartographer plugin for code exploration in Replit

### Utility Libraries
- **Date Handling**: date-fns for date manipulation and formatting
- **Class Management**: clsx and class-variance-authority for conditional styling
- **Form Handling**: React Hook Form with Hookform Resolvers for form validation
- **Real-time**: Native WebSocket implementation for low-latency communication