# 🚀 CyberHub - Modern CTF Resource Management System

A modern, scalable platform for managing Capture The Flag (CTF) resources, learning materials, and notes. Built with **Next.js**, **TypeScript**, and **Supabase** for optimal performance and developer experience.

## ✨ Features

- **🎯 Resource Management**: Organize CTF tools, writeups, and references with advanced categorization
- **📚 Learning Resources**: Curated educational content with difficulty levels and progress tracking
- **📝 Notes System**: Personal notes with categories, due dates, and completion tracking
- **🔍 Advanced Search**: Full-text search capabilities across all content with filters
- **📊 Analytics Dashboard**: Insights into your learning progress and resource usage
- **📁 File Management**: Support for various file types with Supabase Storage integration
- **📱 Responsive Design**: Mobile-first design that works seamlessly on all devices
- **⚡ Real-time Updates**: Live updates with Supabase subscriptions
- **🔒 Secure**: Environment-based configuration with proper security practices

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Database**: Supabase (PostgreSQL) with real-time capabilities
- **Deployment**: Vercel with serverless functions
- **Development**: ESLint, Prettier, Hot Reload

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account

### 1. Setup
```bash
# Clone the repository
git clone https://github.com/yourusername/cyberhub-ctf.git
cd cyberhub-ctf

# Run automated setup
node setup.js
```

### 2. Database Configuration
1. Create a [Supabase project](https://supabase.com)
2. Run the SQL schema: `supabase_schema.sql`
3. Update `.env.local` with your Supabase credentials

### 3. Development
```bash
# Start development server
npm run dev

# Open http://localhost:3000
```

### 4. Deploy to Vercel
```bash
# Push to GitHub
git add . && git commit -m "Initial commit"
git push origin main

# Deploy on Vercel
# 1. Import GitHub repo on vercel.com
# 2. Add environment variables
# 3. Deploy!
```

## 📁 Project Structure

```
cyberhub-ctf/
├── src/
│   ├── pages/              # Next.js pages and API routes
│   │   ├── api/           # Serverless API functions
│   │   ├── _app.tsx       # App wrapper
│   │   └── index.tsx      # Homepage
│   ├── components/        # React components
│   ├── lib/              # Utilities and configurations
│   │   └── supabase.ts   # Database client
│   ├── types/            # TypeScript type definitions
│   └── styles/           # Global styles
├── public/               # Static assets
├── archive/              # Legacy files (JSON data, migration scripts)
├── supabase_schema.sql   # Database schema
└── setup.js             # Automated setup script
```

## 🔧 Configuration

### Environment Variables
Create `.env.local` with:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key
NEXTAUTH_SECRET=your-secret
```

### Database Schema
The application uses a PostgreSQL database with:
- **Resources**: CTF tools and references
- **Learning Resources**: Educational content
- **Notes**: Personal notes and tasks
- **Categories & Tags**: Organization system
- **Analytics**: Usage tracking and insights

## 📚 Usage

### Adding Resources
1. Navigate to "Add Resource"
2. Fill in details (name, category, description, tags)
3. Upload files or add URLs
4. Save and organize

### Managing Notes
1. Create notes with categories and priorities
2. Set due dates and track completion
3. Link notes to resources for context
4. Use tags for advanced organization

### Learning Path
1. Browse curated learning materials
2. Filter by difficulty and category
3. Track progress and completion
4. Build your cybersecurity knowledge

## 🚀 Deployment

### Vercel (Recommended)
- Automatic deployments from GitHub
- Serverless functions for API routes
- Global CDN for optimal performance
- Built-in analytics and monitoring

### Other Platforms
- **Netlify**: Full support with serverless functions
- **Railway**: Database and application hosting
- **DigitalOcean**: App Platform deployment

## 🔄 Migration from Legacy Version

If migrating from the Flask version:
1. Your data is preserved in the `archive/` directory
2. Run the migration script: `npm run migrate`
3. Verify data in your Supabase dashboard
4. Remove archive files when satisfied

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- 📖 [Documentation](./NEXTJS_DEPLOYMENT_GUIDE.md)
- 🐛 [Report Issues](https://github.com/yourusername/cyberhub-ctf/issues)
- 💬 [Discussions](https://github.com/yourusername/cyberhub-ctf/discussions)

---

**Built with ❤️ for the cybersecurity community**