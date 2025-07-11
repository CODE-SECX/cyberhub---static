# CyberHub CTF Resource Management System - Database Migration Guide

## Overview

This guide will help you migrate your CyberHub CTF Resource Management System from JSON file storage to a dynamic Supabase PostgreSQL database. This migration will make your application more scalable, performant, and suitable for production deployment.

## 🎯 Benefits of Migration

- **Better Performance**: Database queries with indexes vs. file I/O
- **Scalability**: Handle multiple concurrent users
- **Data Integrity**: ACID compliance and foreign key constraints
- **Advanced Features**: Full-text search, analytics, real-time updates
- **Production Ready**: Automatic backups, replication, and monitoring
- **Easy Deployment**: No need to manage JSON files in production

## 📋 Prerequisites

1. **Supabase Account**: Create a free account at [supabase.com](https://supabase.com)
2. **Python Environment**: Python 3.8+ with pip
3. **Existing Data**: Your current `resources.json` and `notes_data.json` files

## 🚀 Step-by-Step Migration Process

### Step 1: Set Up Supabase Project

1. **Create New Project**:
   - Go to [Supabase Dashboard](https://app.supabase.com)
   - Click "New Project"
   - Choose organization and enter project details
   - Wait for project to be ready (2-3 minutes)

2. **Get Project Credentials**:
   - Go to Settings → API
   - Copy your `Project URL` and `anon public` key
   - Note down your `service_role` key (for admin operations)

### Step 2: Create Database Schema

1. **Open SQL Editor**:
   - In your Supabase dashboard, go to SQL Editor
   - Click "New Query"

2. **Run Schema Creation**:
   - Copy the entire content of `supabase_schema.sql`
   - Paste it into the SQL editor
   - Click "Run" to execute
   - Verify all tables are created in the Table Editor

### Step 3: Install Dependencies

```bash
# Install new dependencies
pip install supabase python-dotenv psycopg2-binary python-dateutil

# Or install all dependencies
pip install -r requirements.txt
```

### Step 4: Configure Environment

1. **Create Environment File**:
   ```bash
   cp .env.example .env
   ```

2. **Update .env File**:
   ```env
   SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_ANON_KEY=your-anon-key-here
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
   FLASK_SECRET_KEY=your-secret-key-here
   ```

### Step 5: Migrate Existing Data

1. **Run Migration Script**:
   ```bash
   python migrate_data.py
   ```

2. **Verify Migration**:
   - Check the `migration.log` file for any errors
   - Verify data in Supabase Table Editor
   - Ensure all resources, categories, and notes are migrated

### Step 6: Update Application Code

The application code needs to be updated to use database operations instead of JSON files. Here are the key changes needed:

#### 6.1 Create Database Helper Module

Create `database.py`:

```python
import os
from supabase import create_client, Client
from typing import Dict, List, Any, Optional

class DatabaseManager:
    def __init__(self):
        self.supabase: Client = create_client(
            os.getenv('SUPABASE_URL'),
            os.getenv('SUPABASE_ANON_KEY')
        )

    def get_all_resources(self) -> List[Dict]:
        """Get all active resources with details"""
        result = self.supabase.from_('resources_with_details').select('*').eq('is_active', True).execute()
        return result.data

    def get_resource_by_id(self, resource_id: int) -> Optional[Dict]:
        """Get a specific resource by ID"""
        result = self.supabase.from_('resources_with_details').select('*').eq('id', resource_id).execute()
        return result.data[0] if result.data else None

    # Add more methods as needed...
```

#### 6.2 Update Main Application

In `app.py`, replace JSON operations:

```python
# OLD: JSON-based
def load_resources():
    if os.path.exists(app.config["JSON_FILE"]):
        with open(app.config["JSON_FILE"], "r") as f:
            return json.load(f)
    return {"resources": []}

# NEW: Database-based
from database import DatabaseManager
db = DatabaseManager()

def load_resources():
    return {"resources": db.get_all_resources()}
```

### Step 7: Test the Migration

1. **Start the Application**:
   ```bash
   python app.py
   ```

2. **Test Key Features**:
   - Browse resources and categories
   - Add new resources
   - Search functionality
   - Notes management
   - Learning resources

3. **Verify Data Integrity**:
   - Check that all existing data is visible
   - Test CRUD operations
   - Verify relationships (tags, categories)

## 🔧 Configuration Options

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `SUPABASE_URL` | Your Supabase project URL | Yes |
| `SUPABASE_ANON_KEY` | Public API key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Admin API key | Optional |
| `FLASK_SECRET_KEY` | Flask session secret | Yes |
| `DATABASE_URL` | Direct PostgreSQL connection | Optional |

### Supabase Configuration

- **Row Level Security (RLS)**: Currently disabled for simplicity
- **Real-time**: Available for live updates
- **Storage**: Can be used for file uploads
- **Edge Functions**: For advanced server-side logic

## 🚨 Troubleshooting

### Common Issues

1. **Migration Script Fails**:
   - Check your Supabase credentials in `.env`
   - Ensure schema was created successfully
   - Check `migration.log` for specific errors

2. **Application Won't Start**:
   - Verify all dependencies are installed
   - Check environment variables
   - Ensure database connection is working

3. **Data Missing After Migration**:
   - Check if JSON files exist and are readable
   - Verify migration script completed successfully
   - Check Supabase table data directly

4. **Performance Issues**:
   - Ensure indexes are created (included in schema)
   - Check query patterns in application
   - Monitor Supabase dashboard for slow queries

### Getting Help

- Check the `migration.log` file for detailed error messages
- Use Supabase dashboard to inspect database state
- Test database queries directly in SQL Editor
- Review application logs for runtime errors

## 📈 Next Steps

After successful migration, consider these enhancements:

1. **User Authentication**: Implement user accounts with Supabase Auth
2. **Real-time Features**: Add live updates using Supabase subscriptions
3. **File Storage**: Use Supabase Storage for file uploads
4. **Advanced Search**: Implement full-text search with PostgreSQL
5. **Analytics Dashboard**: Create insights from database data
6. **API Endpoints**: Build REST API for mobile/external access
7. **Caching**: Add Redis or similar for improved performance

## 🔒 Security Considerations

- Use Row Level Security (RLS) for multi-user scenarios
- Rotate API keys regularly
- Use service role key only for admin operations
- Implement proper input validation
- Enable HTTPS in production
- Regular database backups (automatic with Supabase)

## 📝 Backup and Recovery

- **Automatic Backups**: Supabase provides automatic daily backups
- **Manual Backup**: Use `pg_dump` for custom backups
- **Data Export**: Export data via Supabase dashboard
- **Point-in-time Recovery**: Available with Supabase Pro plan

---

## ✅ Migration Checklist

- [ ] Supabase project created and configured
- [ ] Database schema deployed (`supabase_schema.sql`)
- [ ] Environment variables configured (`.env`)
- [ ] Dependencies installed (`requirements.txt`)
- [ ] Data migration completed (`migrate_data.py`)
- [ ] Application code updated for database operations
- [ ] Testing completed (all features working)
- [ ] Production deployment configured
- [ ] Backup strategy implemented
- [ ] Documentation updated

---

**🎉 Congratulations!** Your CyberHub CTF Resource Management System is now running on a scalable database backend and ready for production deployment!