# Sketchfab AI - 3D Project Generator

A powerful AI-powered platform that generates complete Next.js projects with React Three Fiber based on your prompts and 3D models from Sketchfab.

## 🚀 Features

### AI Project Generation
- **Complete Project Scaffolding**: Generate entire Next.js applications, not just single components
- **Multi-file Generation**: Creates complete project structures with components, pages, styles, and configs
- **Smart AI Prompts**: Uses DeepSeek AI to understand your requirements and generate production-ready code
- **Project Templates**: Choose from pre-built templates for different project types

### Project Types
- **Full Stack Applications**: Complete Next.js apps with API routes and database integration
- **3D Components**: React Three Fiber components for 3D scenes and animations
- **E-commerce Sites**: Shopping platforms with 3D product viewers
- **Custom Projects**: Tailored to your specific requirements

### File Management
- **Project Explorer**: Browse and edit generated files with syntax highlighting
- **File Statistics**: View file counts, line counts, and project sizes
- **Download Projects**: Export complete projects as ZIP files
- **Code Copying**: Copy individual file contents to clipboard

### 3D Model Integration
- **Sketchfab Integration**: Search and download 3D models directly
- **GLB Support**: Load downloaded models into your 3D scenes
- **Model Management**: Track downloaded models and their usage

## 🛠️ Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **3D Graphics**: React Three Fiber, Three.js
- **AI**: DeepSeek Chat API
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI, Lucide Icons
- **File Handling**: JSZip for project downloads

## 📁 Project Structure

```
sketchfabai/
├── app/
│   ├── api/
│   │   ├── animate/           # AI project generation
│   │   ├── download-project/  # Project ZIP downloads
│   │   ├── project-templates/ # Pre-built templates
│   │   └── search-models/     # Sketchfab model search
│   ├── generator/             # Main AI generation interface
│   ├── projects/              # Project management
│   └── sandbox/               # Code testing environment
├── components/
│   ├── project-file-explorer/ # File browsing interface
│   ├── project-templates/     # Template selection
│   ├── model-viewer/          # 3D model display
│   └── ui/                    # Reusable UI components
└── lib/
    └── project-context.tsx    # Project state management
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm, yarn, or pnpm
- DeepSeek API key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/sketchfabai.git
   cd sketchfabai
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Add your DeepSeek API key:
   ```env
   DEEPSEEK_API_KEY=your_api_key_here
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🎯 Usage

### 1. Search for 3D Models
- Use the search interface to find models on Sketchfab
- Filter by categories, licenses, and features
- Preview models before downloading

### 2. Generate AI Projects
- Select a 3D model from your search results
- Navigate to the AI Generator page
- Choose project type (Full Stack, Component, etc.)
- Write a prompt describing your desired project
- Let AI generate the complete project structure

### 3. Browse Project Templates
- Click the "Templates" button to see pre-built projects
- Choose from different categories (Full Stack, E-commerce, etc.)
- Preview template files and structure
- Apply templates as starting points

### 4. Explore Generated Files
- Use the Project tab to browse all generated files
- View file contents with syntax highlighting
- Copy individual files or download entire projects
- Edit and customize generated code

### 5. Download and Deploy
- Download complete projects as ZIP files
- Extract and run `npm install` in the project directory
- Start development with `npm run dev`
- Deploy to Vercel, Netlify, or your preferred platform

## 🤖 AI Prompt Examples

### Full Stack Application
```
"Create a Next.js e-commerce site with 3D product viewers, shopping cart, user authentication, and payment integration. Include a product catalog, user dashboard, and admin panel."
```

### 3D Component
```
"Generate a React Three Fiber component that displays a rotating 3D model with interactive controls, lighting effects, and smooth animations. Include camera controls and responsive design."
```

### Interactive Scene
```
"Build an interactive 3D scene with multiple animated objects, particle effects, and user interactions. Include sound effects, physics simulation, and mobile touch controls."
```

## 📚 Project Templates

### Next.js Full Stack
- Complete Next.js application structure
- React Three Fiber 3D scenes
- TypeScript configuration
- Tailwind CSS styling
- ESLint and Prettier setup

### React Three Minimal
- Simple React Three Fiber component
- Vite build configuration
- Basic 3D scene with animations
- TypeScript support

### 3D E-commerce
- Product catalog with 3D viewers
- Shopping cart functionality
- User authentication system
- Responsive design
- Payment integration ready

## 🔧 Configuration

### AI Generation Settings
- **Project Type**: Choose between Full Project and Component Only
- **AI Personality**: Creative or Technical modes
- **Token Limits**: Adjust for larger or smaller projects
- **Temperature**: Control AI creativity and consistency

### Project Settings
- **File Structure**: Customize project organization
- **Dependencies**: Select specific libraries and frameworks
- **Build Tools**: Choose between Next.js, Vite, or custom setups
- **Styling**: Tailwind CSS, CSS Modules, or styled-components

## 📦 API Endpoints

### `/api/animate`
Generates complete Next.js projects based on AI prompts.

**POST Parameters:**
- `prompt`: Description of desired project
- `modelName`: Selected 3D model name
- `modelId`: Sketchfab model ID
- `projectType`: Project generation mode
- `conversationHistory`: Previous chat context

**Response:**
- `files`: Object containing all generated files
- `projectName`: Generated project name
- `description`: Project description
- `instructions`: Setup and usage instructions

### `/api/download-project`
Downloads generated projects as ZIP files.

**POST Parameters:**
- `files`: Generated project files
- `projectName`: Project name for ZIP file

### `/api/project-templates`
Returns available project templates.

## 🎨 Customization

### Adding New Templates
1. Create template files in `app/api/project-templates/route.ts`
2. Define file structure and content
3. Add template metadata (name, description, category)
4. Test template generation

### Extending AI Prompts
1. Modify system prompts in `app/api/animate/route.ts`
2. Add new project types and requirements
3. Customize file generation logic
4. Test with different prompt types

### Styling and UI
1. Customize Tailwind CSS configuration
2. Modify component styles in `components/ui/`
3. Add new UI components as needed
4. Update theme and color schemes

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository
2. Set environment variables
3. Deploy automatically on push
4. Configure custom domains

### Netlify
1. Build command: `npm run build`
2. Publish directory: `out`
3. Set environment variables
4. Configure redirects for SPA

### Self-hosted
1. Build the application: `npm run build`
2. Start production server: `npm start`
3. Configure reverse proxy (nginx)
4. Set up SSL certificates

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and commit: `git commit -m 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

### Development Guidelines
- Follow TypeScript best practices
- Use conventional commit messages
- Add tests for new features
- Update documentation as needed
- Follow the existing code style

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Sketchfab**: 3D model platform and API
- **DeepSeek**: AI model provider
- **React Three Fiber**: 3D graphics library
- **Next.js**: React framework
- **Vercel**: Deployment platform

## 📞 Support

- **Documentation**: [Project Wiki](https://github.com/yourusername/sketchfabai/wiki)
- **Issues**: [GitHub Issues](https://github.com/yourusername/sketchfabai/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/sketchfabai/discussions)
- **Email**: support@sketchfabai.com

## 🔮 Roadmap

### Phase 1 (Current)
- ✅ AI project generation
- ✅ Project templates
- ✅ File management
- ✅ 3D model integration

### Phase 2 (Next)
- 🔄 Advanced AI customization
- 🔄 Real-time collaboration
- 🔄 Version control integration
- 🔄 Performance optimization

### Phase 3 (Future)
- 📋 AI-powered debugging
- 📋 Automated testing
- 📋 Deployment automation
- 📋 Community marketplace

---

**Built with ❤️ by the Sketchfab AI Team**
