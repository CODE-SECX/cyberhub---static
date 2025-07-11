#!/usr/bin/env python3
"""
Data Migration Script for CyberHub CTF Resource Management System
Migrates data from JSON files to Supabase PostgreSQL database

Prerequisites:
1. Run supabase_schema.sql in your Supabase project first
2. Install required packages: pip install supabase python-dotenv
3. Set up environment variables in .env file
4. Ensure JSON files (resources.json, notes_data.json) exist

Usage:
    python migrate_data.py
"""

import json
import os
import sys
from datetime import datetime
from typing import Dict, List, Any, Optional
import logging
from supabase import create_client, Client
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('migration.log'),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)

class DataMigrator:
    def __init__(self):
        """Initialize the data migrator with Supabase client"""
        self.supabase_url = os.getenv('SUPABASE_URL')
        self.supabase_key = os.getenv('SUPABASE_ANON_KEY')

        if not self.supabase_url or not self.supabase_key:
            raise ValueError("SUPABASE_URL and SUPABASE_ANON_KEY must be set in environment variables")

        self.supabase: Client = create_client(self.supabase_url, self.supabase_key)
        self.category_mapping = {}  # Maps old category slugs to new IDs
        self.learning_category_mapping = {}  # Maps old learning category IDs to new IDs
        self.tag_mapping = {}  # Maps tag names to IDs

    def load_json_data(self, filename: str) -> Dict[str, Any]:
        """Load data from JSON file"""
        try:
            if not os.path.exists(filename):
                logger.warning(f"File {filename} not found, returning empty data")
                return {}

            with open(filename, 'r', encoding='utf-8') as f:
                data = json.load(f)
                logger.info(f"Loaded {filename} successfully")
                return data
        except Exception as e:
            logger.error(f"Error loading {filename}: {str(e)}")
            return {}

    def migrate_categories(self, resources_data: Dict[str, Any]) -> None:
        """Migrate categories from JSON to database"""
        logger.info("Starting category migration...")

        # Default categories from the original app.py
        default_categories = [
            {"name": "Web Exploitation", "slug": "web", "icon": "fas fa-globe"},
            {"name": "Cryptography", "slug": "crypto", "icon": "fas fa-key"},
            {"name": "Reverse Engineering", "slug": "rev", "icon": "fas fa-microchip"},
            {"name": "Binary Exploitation", "slug": "pwn", "icon": "fas fa-bug"},
            {"name": "Forensics", "slug": "forensics", "icon": "fas fa-search"},
            {"name": "Miscellaneous", "slug": "misc", "icon": "fas fa-puzzle-piece"}
        ]

        # Get existing categories from JSON data
        existing_categories = resources_data.get('categories', default_categories)

        for category in existing_categories:
            try:
                # Check if category already exists
                result = self.supabase.table('categories').select('id, slug').eq('slug', category['slug']).execute()

                if result.data:
                    # Category exists, use existing ID
                    category_id = result.data[0]['id']
                    logger.info(f"Category '{category['name']}' already exists with ID {category_id}")
                else:
                    # Insert new category
                    result = self.supabase.table('categories').insert({
                        'name': category['name'],
                        'slug': category['slug'],
                        'icon': category.get('icon', 'fas fa-folder'),
                        'description': category.get('description', '')
                    }).execute()

                    category_id = result.data[0]['id']
                    logger.info(f"Inserted category '{category['name']}' with ID {category_id}")

                self.category_mapping[category['slug']] = category_id

            except Exception as e:
                logger.error(f"Error migrating category '{category['name']}': {str(e)}")

    def migrate_learning_categories(self, resources_data: Dict[str, Any]) -> None:
        """Migrate learning categories from JSON to database"""
        logger.info("Starting learning category migration...")

        # Default learning categories from the original app.py
        default_learning_categories = [
            {"id": 1, "name": "Introduction to CTF", "slug": "intro", "icon": "fas fa-flag"},
            {"id": 2, "name": "Web Security", "slug": "web-security", "icon": "fas fa-spider"},
            {"id": 3, "name": "Cryptography Basics", "slug": "crypto-basics", "icon": "fas fa-lock"},
            {"id": 4, "name": "Binary Analysis", "slug": "binary", "icon": "fas fa-microchip"},
            {"id": 5, "name": "Forensics Techniques", "slug": "forensics-tech", "icon": "fas fa-search"},
            {"id": 6, "name": "OSINT", "slug": "osint", "icon": "fas fa-eye"}
        ]

        existing_learning_categories = resources_data.get('learning_categories', default_learning_categories)

        for category in existing_learning_categories:
            try:
                # Check if category already exists
                result = self.supabase.table('learning_categories').select('id, slug').eq('slug', category['slug']).execute()

                if result.data:
                    # Category exists, use existing ID
                    new_category_id = result.data[0]['id']
                    logger.info(f"Learning category '{category['name']}' already exists with ID {new_category_id}")
                else:
                    # Insert new category
                    result = self.supabase.table('learning_categories').insert({
                        'name': category['name'],
                        'slug': category['slug'],
                        'icon': category.get('icon', 'fas fa-book'),
                        'description': category.get('description', '')
                    }).execute()

                    new_category_id = result.data[0]['id']
                    logger.info(f"Inserted learning category '{category['name']}' with ID {new_category_id}")

                # Map old ID to new ID
                old_id = category.get('id', category['slug'])
                self.learning_category_mapping[old_id] = new_category_id

            except Exception as e:
                logger.error(f"Error migrating learning category '{category['name']}': {str(e)}")

    def get_or_create_tag(self, tag_name: str) -> int:
        """Get existing tag ID or create new tag"""
        if tag_name in self.tag_mapping:
            return self.tag_mapping[tag_name]

        try:
            # Check if tag exists
            result = self.supabase.table('tags').select('id').eq('name', tag_name).execute()

            if result.data:
                tag_id = result.data[0]['id']
            else:
                # Create new tag
                result = self.supabase.table('tags').insert({
                    'name': tag_name,
                    'color': '#6c757d'  # Default color
                }).execute()
                tag_id = result.data[0]['id']
                logger.info(f"Created new tag '{tag_name}' with ID {tag_id}")

            self.tag_mapping[tag_name] = tag_id
            return tag_id

        except Exception as e:
            logger.error(f"Error creating tag '{tag_name}': {str(e)}")
            return None

    def migrate_resources(self, resources_data: Dict[str, Any]) -> None:
        """Migrate resources from JSON to database"""
        logger.info("Starting resources migration...")

        resources = resources_data.get('resources', [])

        for resource in resources:
            try:
                # Get category ID
                category_slug = resource.get('category', 'misc')
                category_id = self.category_mapping.get(category_slug)

                if not category_id:
                    logger.warning(f"Category '{category_slug}' not found for resource '{resource['name']}', using misc")
                    category_id = self.category_mapping.get('misc')

                # Prepare resource data
                resource_data = {
                    'name': resource['name'],
                    'category_id': category_id,
                    'url': resource.get('url', ''),
                    'description': resource.get('description', ''),
                    'description_html': resource.get('description_html', resource.get('description', '')),
                    'file_path': resource.get('file_path'),
                    'file_name': resource.get('file_name'),
                    'date_added': resource.get('date_added', datetime.now().isoformat()),
                    'date_updated': resource.get('date_updated'),
                    'added_by': resource.get('added_by', 'Anonymous'),
                    'rating': float(resource.get('rating', 0.0)),
                    'ratings_count': int(resource.get('ratings_count', 0)),
                    'views': int(resource.get('views', 0)),
                    'is_featured': resource.get('is_featured', False),
                    'is_active': True
                }

                # Insert resource
                result = self.supabase.table('resources').insert(resource_data).execute()
                resource_id = result.data[0]['id']
                logger.info(f"Inserted resource '{resource['name']}' with ID {resource_id}")

                # Handle tags
                tags = resource.get('tags', [])
                for tag_name in tags:
                    if tag_name.strip():
                        tag_id = self.get_or_create_tag(tag_name.strip())
                        if tag_id:
                            # Insert resource-tag relationship
                            self.supabase.table('resource_tags').insert({
                                'resource_id': resource_id,
                                'tag_id': tag_id
                            }).execute()

            except Exception as e:
                logger.error(f"Error migrating resource '{resource.get('name', 'Unknown')}': {str(e)}")

    def migrate_learning_resources(self, resources_data: Dict[str, Any]) -> None:
        """Migrate learning resources from JSON to database"""
        logger.info("Starting learning resources migration...")

        learning_resources = resources_data.get('learning_resources', [])

        for learning_resource in learning_resources:
            try:
                # Prepare learning resource data
                learning_data = {
                    'title': learning_resource['title'],
                    'description': learning_resource['description'],
                    'url': learning_resource.get('url', ''),
                    'difficulty': learning_resource.get('difficulty', 'Medium'),
                    'estimated_time': learning_resource.get('estimated_time'),
                    'prerequisites': learning_resource.get('prerequisites'),
                    'date_added': learning_resource.get('date_added', datetime.now().isoformat()),
                    'date_updated': learning_resource.get('date_updated'),
                    'added_by': learning_resource.get('added_by', 'Anonymous'),
                    'views': int(learning_resource.get('views', 0)),
                    'completed_by': int(learning_resource.get('completed_by', 0)),
                    'is_featured': learning_resource.get('is_featured', False),
                    'is_active': True
                }

                # Insert learning resource
                result = self.supabase.table('learning_resources').insert(learning_data).execute()
                learning_resource_id = result.data[0]['id']
                logger.info(f"Inserted learning resource '{learning_resource['title']}' with ID {learning_resource_id}")

                # Handle category relationships
                category_ids = learning_resource.get('category_ids', [])
                for old_category_id in category_ids:
                    new_category_id = self.learning_category_mapping.get(old_category_id)
                    if new_category_id:
                        # Insert learning resource-category relationship
                        self.supabase.table('learning_resource_categories').insert({
                            'learning_resource_id': learning_resource_id,
                            'learning_category_id': new_category_id
                        }).execute()

            except Exception as e:
                logger.error(f"Error migrating learning resource '{learning_resource.get('title', 'Unknown')}': {str(e)}")

    def migrate_notes(self, notes_data: Dict[str, Any]) -> None:
        """Migrate notes from JSON to database"""
        logger.info("Starting notes migration...")

        notes = notes_data.get('notes', [])

        for note in notes:
            try:
                # Prepare note data
                note_data = {
                    'title': note['title'],
                    'content': note['content'],
                    'category': note.get('category', 'general'),
                    'completed': note.get('completed', False),
                    'created_date': note.get('created_date', datetime.now().date().isoformat()),
                    'due_date': note.get('due_date'),
                    'priority': note.get('priority', 1),
                    'tags': note.get('tags', [])
                }

                # Insert note
                result = self.supabase.table('notes').insert(note_data).execute()
                note_id = result.data[0]['id']
                logger.info(f"Inserted note '{note['title']}' with ID {note_id}")

            except Exception as e:
                logger.error(f"Error migrating note '{note.get('title', 'Unknown')}': {str(e)}")

    def run_migration(self) -> None:
        """Run the complete migration process"""
        logger.info("Starting data migration from JSON to Supabase...")

        try:
            # Load JSON data
            resources_data = self.load_json_data('resources.json')
            notes_data = self.load_json_data('notes_data.json')

            # Run migrations in order
            self.migrate_categories(resources_data)
            self.migrate_learning_categories(resources_data)
            self.migrate_resources(resources_data)
            self.migrate_learning_resources(resources_data)
            self.migrate_notes(notes_data)

            logger.info("Migration completed successfully!")

        except Exception as e:
            logger.error(f"Migration failed: {str(e)}")
            raise

def main():
    """Main function to run the migration"""
    try:
        migrator = DataMigrator()
        migrator.run_migration()
        print("\n✅ Migration completed successfully!")
        print("📋 Check migration.log for detailed logs")
        print("🚀 You can now update your application to use the database")

    except Exception as e:
        print(f"\n❌ Migration failed: {str(e)}")
        print("📋 Check migration.log for detailed error information")
        sys.exit(1)

if __name__ == "__main__":
    main()