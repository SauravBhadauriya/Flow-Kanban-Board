# Flow Kanban Board

A production-ready task management system built with React 18, TypeScript, and Tailwind CSS. Features a complete Kanban workflow with drag-and-drop functionality, data persistence, and advanced task management capabilities.

## ✨ Features

- **Kanban Workflow**: Three-column board (Todo, In Progress, Done)
- **Drag & Drop**: Native HTML5 drag-and-drop with visual feedback
- **Task Management**: Create, edit, delete, and move tasks
- **Search & Filter**: Real-time search and priority-based filtering
- **Data Persistence**: Auto-save to LocalStorage with backup/recovery
- **Export/Import**: JSON-based data portability
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Type Safety**: Full TypeScript implementation
- **Error Handling**: Comprehensive error boundaries and user feedback
- **Accessibility**: Keyboard navigation and screen reader support

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd taskmanagement

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🏗️ Architecture

### Tech Stack
- **React 18**: Modern React with hooks and concurrent features
- **TypeScript**: Full type safety and developer experience
- **Tailwind CSS**: Utility-first CSS framework
- **Vite**: Fast build tool and development server
- **Lucide React**: Beautiful, customizable icons

### State Management
- **useReducer**: Centralized state management with typed actions
- **Custom Hooks**: Reusable logic for tasks and notifications
- **LocalStorage**: Client-side data persistence

### Key Components
- `KanbanBoard`: Main container component
- `Column`: Reusable column component for each status
- `TaskCard`: Individual task with inline editing
- `TaskForm`: Controlled form for task creation
- `Toast`: Notification system for user feedback

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── Column.tsx
│   ├── ErrorBoundary.tsx
│   ├── KanbanBoard.tsx
│   ├── LoadingSpinner.tsx
│   ├── TaskCard.tsx
│   ├── TaskForm.tsx
│   └── Toast.tsx
├── hooks/              # Custom React hooks
│   ├── useTaskReducer.ts
│   └── useToast.ts
├── services/           # Business logic services
│   └── storageService.ts
├── types/              # TypeScript type definitions
│   └── kanban.ts
├── utils/              # Utility functions
│   └── taskValidation.ts
├── constants/          # Application constants
│   └── kanban.ts
├── App.tsx            # Root component
└── main.tsx           # Application entry point
```

## 🎯 Key Features

### Task Management
- Create tasks with title, description, priority, and tags
- Edit tasks inline with validation
- Delete tasks with confirmation
- Move tasks between columns via drag-and-drop or buttons

### Data Operations
- Auto-save every second with debouncing
- Manual save option for immediate persistence
- Export data as JSON file
- Import data from JSON file
- Backup and recovery system

### Search & Filtering
- Real-time search across title, description, and tags
- Filter by priority level (High, Medium, Low)
- Clear filters functionality
- Keyboard shortcut support

### User Experience
- Loading states for all async operations
- Toast notifications for user feedback
- Empty states with helpful messages
- Responsive design for all devices
- Keyboard shortcuts (/ for search, N for new task)

## 🔧 Configuration

### Column Configuration
Columns are configured in `src/constants/kanban.ts`:
- **Todo**: Unlimited tasks
- **In Progress**: WIP limit of 3 tasks
- **Done**: Unlimited tasks

### Application Limits
- Max tasks per column: 50
- Max title length: 100 characters
- Max description length: 500 characters
- Max tags per task: 5
- Auto-save delay: 1 second

## 🧪 Development

### Available Scripts
- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run preview`: Preview production build
- `npm run lint`: Run ESLint

### Code Quality
- TypeScript strict mode enabled
- ESLint with React and TypeScript rules
- Consistent code formatting
- Comprehensive error handling

## 🚀 Deployment

The application is ready for deployment to any static hosting service:

```bash
# Build the application
npm run build

# The dist/ folder contains the production build
```

Recommended platforms:
- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront

## 🔐 Security

- Input sanitization to prevent XSS attacks
- Data validation on all user inputs
- Type safety with TypeScript
- Secure error handling without information leakage

## 📱 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- React team for the amazing framework
- Tailwind CSS for the utility-first approach
- Lucide for the beautiful icons
- Vite for the fast development experience
