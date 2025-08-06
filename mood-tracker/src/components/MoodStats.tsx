import { Calendar, TrendingUp, Target, Award, Clock, Smile } from 'lucide-react';
import { format } from 'date-fns';
import type { MoodEntry, MoodStats as MoodStatsType } from '../types/mood';
import { getEntriesForPeriod, getMoodById } from '../utils/moodUtils';

interface MoodStatsProps {
  entries: MoodEntry[];
  stats: MoodStatsType;
}

export default function MoodStats({ entries, stats }: MoodStatsProps) {
  const weekEntries = getEntriesForPeriod(entries, 7);
  const monthEntries = getEntriesForPeriod(entries, 30);

  // Calculate weekly average
  const weeklyAverage = weekEntries.length > 0 
    ? (weekEntries.reduce((sum, entry) => sum + entry.intensity, 0) / weekEntries.length).toFixed(1)
    : '0';

  // Calculate monthly average
  const monthlyAverage = monthEntries.length > 0 
    ? (monthEntries.reduce((sum, entry) => sum + entry.intensity, 0) / monthEntries.length).toFixed(1)
    : '0';

  // Get top 3 moods
  const topMoods = Object.entries(stats.moodCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 3)
    .map(([moodId, count]) => ({
      mood: getMoodById(moodId),
      count
    }))
    .filter(item => item.mood);

  // Calculate completion rate
  const daysInMonth = 30;
  const completionRate = Math.round((monthEntries.length / daysInMonth) * 100);

  // Recent activity
  const recentEntries = entries.slice(0, 5);

  if (entries.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-4">📈</div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">No Statistics Yet</h2>
        <p className="text-gray-600">Start tracking your mood to see detailed statistics and insights!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Mood Statistics</h2>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="mood-card text-center">
          <div className="p-3 bg-blue-100 rounded-lg w-fit mx-auto mb-3">
            <Calendar className="w-6 h-6 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-blue-600">{stats.streak}</div>
          <div className="text-sm text-gray-600">Day Streak</div>
        </div>

        <div className="mood-card text-center">
          <div className="p-3 bg-green-100 rounded-lg w-fit mx-auto mb-3">
            <TrendingUp className="w-6 h-6 text-green-600" />
          </div>
          <div className="text-2xl font-bold text-green-600">{stats.totalEntries}</div>
          <div className="text-sm text-gray-600">Total Entries</div>
        </div>

        <div className="mood-card text-center">
          <div className="p-3 bg-purple-100 rounded-lg w-fit mx-auto mb-3">
            <Target className="w-6 h-6 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-purple-600">{stats.averageIntensity}</div>
          <div className="text-sm text-gray-600">Avg Intensity</div>
        </div>

        <div className="mood-card text-center">
          <div className="p-3 bg-orange-100 rounded-lg w-fit mx-auto mb-3">
            <Award className="w-6 h-6 text-orange-600" />
          </div>
          <div className="text-2xl font-bold text-orange-600">{completionRate}%</div>
          <div className="text-sm text-gray-600">Monthly Goal</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Period Averages */}
        <div className="mood-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            Period Averages
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Last 7 days</span>
              <div className="flex items-center space-x-2">
                <span className="font-semibold">{weeklyAverage}/5</span>
                <div className="w-16 h-2 bg-gray-200 rounded-full">
                  <div 
                    className="h-2 bg-blue-500 rounded-full"
                    style={{ width: `${(parseFloat(weeklyAverage) / 5) * 100}%` }}
                  />
                </div>
              </div>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Last 30 days</span>
              <div className="flex items-center space-x-2">
                <span className="font-semibold">{monthlyAverage}/5</span>
                <div className="w-16 h-2 bg-gray-200 rounded-full">
                  <div 
                    className="h-2 bg-green-500 rounded-full"
                    style={{ width: `${(parseFloat(monthlyAverage) / 5) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-600">All time</span>
              <div className="flex items-center space-x-2">
                <span className="font-semibold">{stats.averageIntensity}/5</span>
                <div className="w-16 h-2 bg-gray-200 rounded-full">
                  <div 
                    className="h-2 bg-purple-500 rounded-full"
                    style={{ width: `${(stats.averageIntensity / 5) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Top Moods */}
        <div className="mood-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Smile className="w-5 h-5 mr-2" />
            Most Common Moods
          </h3>
          <div className="space-y-3">
            {topMoods.map((item, index) => (
              <div key={item.mood?.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-gray-100 rounded-full text-sm font-medium">
                    {index + 1}
                  </div>
                  <span className="text-xl">{item.mood?.emoji}</span>
                  <span className="font-medium">{item.mood?.name}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">{item.count} times</span>
                  <div className="w-16 h-2 bg-gray-200 rounded-full">
                    <div 
                      className="h-2 rounded-full"
                      style={{ 
                        width: `${(item.count / stats.totalEntries) * 100}%`,
                        backgroundColor: item.mood?.color 
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
            
            {topMoods.length === 0 && (
              <p className="text-gray-500 text-center py-4">No mood data available</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mood-card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {recentEntries.map(entry => (
            <div key={entry.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{entry.emoji}</span>
                <div>
                  <div className="font-medium">{entry.mood.name}</div>
                  <div className="text-sm text-gray-600">
                    {format(new Date(entry.date), 'MMM d, yyyy')}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium">{entry.intensity}/5</div>
                {entry.tags.length > 0 && (
                  <div className="text-xs text-gray-500">
                    {entry.tags.slice(0, 2).join(', ')}
                    {entry.tags.length > 2 && '...'}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Insights */}
      <div className="mood-card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Insights & Recommendations</h3>
        <div className="space-y-3 text-sm">
          {stats.streak >= 7 && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-800">
                🎉 Great job! You've maintained a {stats.streak}-day streak. Consistency is key to understanding your patterns.
              </p>
            </div>
          )}
          
          {stats.averageIntensity >= 4 && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-800">
                😊 Your average mood intensity is quite high ({stats.averageIntensity}/5)! You seem to be in a good place emotionally.
              </p>
            </div>
          )}
          
          {stats.averageIntensity < 2.5 && stats.totalEntries >= 5 && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-yellow-800">
                🤗 Your mood intensity has been on the lower side. Consider talking to someone or engaging in activities that bring you joy.
              </p>
            </div>
          )}
          
          {completionRate < 50 && (
            <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <p className="text-purple-800">
                📅 Try to log your mood more regularly to get better insights. Aim for at least 20 entries per month!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
