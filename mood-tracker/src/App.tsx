import { useState, useEffect } from 'react';
import { Calendar, BarChart3, TrendingUp, Plus } from 'lucide-react';
import type { MoodEntry } from './types/mood';
import { MoodStorageService } from './utils/storage';
import { calculateMoodStats, formatDate } from './utils/moodUtils';
import MoodEntryForm from './components/MoodEntryForm';
import MoodCalendar from './components/MoodCalendar';
import MoodCharts from './components/MoodCharts';
import MoodStats from './components/MoodStats';
import Header from './components/Header';

type View = 'today' | 'calendar' | 'charts' | 'stats';

function App() {
  const [currentView, setCurrentView] = useState<View>('today');
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [showEntryForm, setShowEntryForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(formatDate(new Date()));

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = () => {
    const loadedEntries = MoodStorageService.getAllEntries();
    setEntries(loadedEntries);
  };

  const handleSaveEntry = (entry: MoodEntry) => {
    MoodStorageService.saveEntry(entry);
    loadEntries();
    setShowEntryForm(false);
  };

  const handleDeleteEntry = (id: string) => {
    MoodStorageService.deleteEntry(id);
    loadEntries();
  };

  const todayEntry = entries.find(entry => entry.date === formatDate(new Date()));
  const stats = calculateMoodStats(entries);

  const navItems = [
    { id: 'today' as View, label: 'Today', icon: Plus },
    { id: 'calendar' as View, label: 'Calendar', icon: Calendar },
    { id: 'charts' as View, label: 'Charts', icon: BarChart3 },
    { id: 'stats' as View, label: 'Stats', icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex space-x-1">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setCurrentView(id)}
                className={`px-4 py-3 text-sm font-medium flex items-center space-x-2 border-b-2 transition-colors ${
                  currentView === id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon size={18} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        {currentView === 'today' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                How are you feeling today?
              </h2>
              <p className="text-gray-600">
                {formatDate(new Date())}
              </p>
            </div>

            {todayEntry ? (
              <div className="mood-card max-w-md mx-auto text-center">
                <div className="text-6xl mb-4">{todayEntry.emoji}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {todayEntry.mood.name}
                </h3>
                <p className="text-gray-600 mb-4">
                  Intensity: {todayEntry.intensity}/5
                </p>
                {todayEntry.note && (
                  <p className="text-gray-700 italic mb-4">"{todayEntry.note}"</p>
                )}
                {todayEntry.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 justify-center">
                    {todayEntry.tags.map(tag => (
                      <span key={tag} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                <button
                  onClick={() => setShowEntryForm(true)}
                  className="btn-secondary mt-4"
                >
                  Edit Entry
                </button>
              </div>
            ) : (
              <div className="text-center">
                <button
                  onClick={() => setShowEntryForm(true)}
                  className="btn-primary text-lg px-8 py-3"
                >
                  <Plus className="inline mr-2" size={20} />
                  Log Your Mood
                </button>
              </div>
            )}

            {/* Quick Stats */}
            {entries.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                <div className="mood-card text-center">
                  <div className="text-2xl font-bold text-blue-600">{stats.streak}</div>
                  <div className="text-sm text-gray-600">Day Streak</div>
                </div>
                <div className="mood-card text-center">
                  <div className="text-2xl font-bold text-green-600">{stats.totalEntries}</div>
                  <div className="text-sm text-gray-600">Total Entries</div>
                </div>
                <div className="mood-card text-center">
                  <div className="text-2xl font-bold text-purple-600">{stats.averageIntensity}</div>
                  <div className="text-sm text-gray-600">Avg Intensity</div>
                </div>
              </div>
            )}
          </div>
        )}

        {currentView === 'calendar' && (
          <MoodCalendar
            entries={entries}
            selectedDate={selectedDate}
            onDateSelect={setSelectedDate}
            onEntryEdit={() => setShowEntryForm(true)}
          />
        )}

        {currentView === 'charts' && (
          <MoodCharts entries={entries} />
        )}

        {currentView === 'stats' && (
          <MoodStats entries={entries} stats={stats} />
        )}
      </main>

      {/* Entry Form Modal */}
      {showEntryForm && (
        <MoodEntryForm
          date={selectedDate}
          existingEntry={currentView === 'today' ? todayEntry : entries.find(e => e.date === selectedDate)}
          onSave={handleSaveEntry}
          onCancel={() => setShowEntryForm(false)}
        />
      )}
    </div>
  );
}

export default App;
