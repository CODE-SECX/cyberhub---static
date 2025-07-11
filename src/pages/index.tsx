import { GetServerSideProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { DatabaseService } from '@/lib/supabase';
import { Resource, LearningResource, Note, Analytics } from '@/types';
import {
  BookOpenIcon,
  DocumentTextIcon,
  AcademicCapIcon,
  ChartBarIcon,
  StarIcon,
  EyeIcon,
  ClockIcon,
  TagIcon
} from '@heroicons/react/24/outline';

interface HomePageProps {
  recentResources: Resource[];
  recentLearningResources: LearningResource[];
  recentNotes: Note[];
  analytics: Analytics;
}

export default function HomePage({
  recentResources,
  recentLearningResources,
  recentNotes,
  analytics
}: HomePageProps) {
  return (
    <>
      <Head>
        <title>CyberHub - CTF Resource Management</title>
        <meta name="description" content="Your comprehensive CTF resource management platform" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <h1 className="text-2xl font-bold text-gray-900">
                    <span className="text-cyber-600">Cyber</span>Hub
                  </h1>
                </div>
                <nav className="hidden md:ml-10 md:flex md:space-x-8">
                  <Link href="/resources" className="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                    Resources
                  </Link>
                  <Link href="/learning" className="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                    Learning
                  </Link>
                  <Link href="/notes" className="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                    Notes
                  </Link>
                  <Link href="/analytics" className="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                    Analytics
                  </Link>
                </nav>
              </div>
              <div className="flex items-center space-x-4">
                <Link href="/resources/add" className="btn-primary">
                  Add Resource
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <div className="bg-gradient-to-r from-cyber-600 to-primary-600 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center">
              <h1 className="text-4xl font-bold sm:text-5xl md:text-6xl">
                CTF Resource Management
              </h1>
              <p className="mt-3 max-w-md mx-auto text-xl sm:text-2xl md:mt-5 md:max-w-3xl">
                Organize, learn, and excel in cybersecurity challenges with our comprehensive platform
              </p>
              <div className="mt-10 flex justify-center space-x-6">
                <Link href="/resources" className="bg-white text-cyber-600 hover:bg-gray-100 px-8 py-3 rounded-lg font-semibold transition-colors">
                  Browse Resources
                </Link>
                <Link href="/learning" className="border-2 border-white text-white hover:bg-white hover:text-cyber-600 px-8 py-3 rounded-lg font-semibold transition-colors">
                  Start Learning
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="bg-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-cyber-600">{analytics.most_viewed.length}</div>
                <div className="text-gray-600">Total Resources</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-cyber-600">{Object.keys(analytics.categories).length}</div>
                <div className="text-gray-600">Categories</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-cyber-600">{Object.keys(analytics.popular_tags).length}</div>
                <div className="text-gray-600">Tags</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-cyber-600">{recentNotes.length}</div>
                <div className="text-gray-600">Notes</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Recent Resources */}
            <div className="lg:col-span-2">
              <div className="card">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                      <BookOpenIcon className="w-6 h-6 mr-2 text-cyber-600" />
                      Recent Resources
                    </h2>
                    <Link href="/resources" className="text-cyber-600 hover:text-cyber-800 text-sm font-medium">
                      View all →
                    </Link>
                  </div>

                  <div className="space-y-4">
                    {recentResources.slice(0, 5).map((resource) => (
                      <div key={resource.id} className="border-l-4 border-cyber-500 pl-4 py-2">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <Link href={`/resources/${resource.id}`} className="text-lg font-medium text-gray-900 hover:text-cyber-600">
                              {resource.name}
                            </Link>
                            <div className="flex items-center mt-1 space-x-4 text-sm text-gray-500">
                              <span className="flex items-center">
                                <TagIcon className="w-4 h-4 mr-1" />
                                {resource.category_name}
                              </span>
                              <span className="flex items-center">
                                <StarIcon className="w-4 h-4 mr-1" />
                                {resource.rating.toFixed(1)}
                              </span>
                              <span className="flex items-center">
                                <EyeIcon className="w-4 h-4 mr-1" />
                                {resource.views}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Learning Resources */}
              <div className="card mt-8">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                      <AcademicCapIcon className="w-6 h-6 mr-2 text-cyber-600" />
                      Learning Resources
                    </h2>
                    <Link href="/learning" className="text-cyber-600 hover:text-cyber-800 text-sm font-medium">
                      View all →
                    </Link>
                  </div>

                  <div className="space-y-4">
                    {recentLearningResources.slice(0, 3).map((resource) => (
                      <div key={resource.id} className="border-l-4 border-green-500 pl-4 py-2">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <Link href={`/learning/${resource.id}`} className="text-lg font-medium text-gray-900 hover:text-cyber-600">
                              {resource.title}
                            </Link>
                            <div className="flex items-center mt-1 space-x-4 text-sm text-gray-500">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium difficulty-${resource.difficulty.toLowerCase()}`}>
                                {resource.difficulty}
                              </span>
                              <span className="flex items-center">
                                <EyeIcon className="w-4 h-4 mr-1" />
                                {resource.views}
                              </span>
                              {resource.estimated_time && (
                                <span className="flex items-center">
                                  <ClockIcon className="w-4 h-4 mr-1" />
                                  {resource.estimated_time}m
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-8">

              {/* Recent Notes */}
              <div className="card">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                      <DocumentTextIcon className="w-6 h-6 mr-2 text-cyber-600" />
                      Recent Notes
                    </h2>
                    <Link href="/notes" className="text-cyber-600 hover:text-cyber-800 text-sm font-medium">
                      View all →
                    </Link>
                  </div>

                  <div className="space-y-3">
                    {recentNotes.slice(0, 5).map((note) => (
                      <div key={note.id} className="border-b border-gray-200 pb-3 last:border-b-0">
                        <Link href={`/notes/${note.id}`} className="text-sm font-medium text-gray-900 hover:text-cyber-600 line-clamp-2">
                          {note.title}
                        </Link>
                        <div className="flex items-center mt-1 text-xs text-gray-500">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            note.completed ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {note.completed ? 'Completed' : 'Pending'}
                          </span>
                          <span className="ml-2">{new Date(note.created_date).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="card">
                <div className="p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
                  <div className="space-y-3">
                    <Link href="/resources/add" className="block w-full btn-primary text-center">
                      Add Resource
                    </Link>
                    <Link href="/learning/add" className="block w-full btn-secondary text-center">
                      Add Learning Resource
                    </Link>
                    <Link href="/notes/add" className="block w-full btn-secondary text-center">
                      Create Note
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export const getServerSideProps: GetServerSideProps = async () => {
  const db = new DatabaseService(true);

  try {
    const [resourcesResult, learningResult, notesResult, analytics] = await Promise.all([
      db.getResources({ limit: 10 }),
      db.getLearningResources({ limit: 5 }),
      db.getNotes({ limit: 10 }),
      db.getAnalytics()
    ]);

    return {
      props: {
        recentResources: resourcesResult.data || [],
        recentLearningResources: learningResult.data || [],
        recentNotes: notesResult.data || [],
        analytics: analytics || { categories: {}, popular_tags: {}, most_viewed: [], most_rated: [] }
      }
    };
  } catch (error) {
    console.error('Error fetching data:', error);
    return {
      props: {
        recentResources: [],
        recentLearningResources: [],
        recentNotes: [],
        analytics: { categories: {}, popular_tags: {}, most_viewed: [], most_rated: [] }
      }
    };
  }
};