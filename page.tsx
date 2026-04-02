'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Line
} from 'recharts';
import { RotateCcw, Download, Moon, Sun, Calendar } from 'lucide-react';

const DEFAULT_HABITS = [
  "Gimnasio/Ejercicio",
  "Orar diario",
  "90 min Trabajo Profundo",
  "Dormir 8hrs",
  "Beber 4 Litros",
  "Sin distracciones",
  "Comer saludable",
  "60 min Estudio",
  "Ducha fría",
  "Leer 10 Páginas"
];

const STORAGE_KEY = 'habit-tracker-data';
const DAYS = 30;
const TARGET_SCORE = 7;

// Create default data array
function createDefaultData(): boolean[][] {
  return DEFAULT_HABITS.map(() => Array(DAYS).fill(false));
}

// Load data from localStorage (client-side only)
function loadFromStorage(): boolean[][] | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.data)) {
        return parsed.data;
      }
    }
  } catch (error) {
    console.warn('Error loading data from localStorage:', error);
  }
  return null;
}

// Global flag to track if we've loaded from storage
let initialDataLoaded = false;
let cachedInitialData: boolean[][] | null = null;

// Get initial data (called once)
function getInitialData(): boolean[][] {
  if (initialDataLoaded) {
    return cachedInitialData || createDefaultData();
  }
  initialDataLoaded = true;
  cachedInitialData = loadFromStorage();
  return cachedInitialData || createDefaultData();
}

export default function HabitTracker() {
  // Use lazy initializer to load data once
  const [data, setData] = useState<boolean[][]>(getInitialData);
  const [darkMode, setDarkMode] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Save to localStorage with debounce
  const saveToStorage = useCallback((dataToSave: boolean[][]) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          data: dataToSave,
          lastUpdated: new Date().toISOString()
        }));
      } catch (error) {
        console.warn('Error saving data to localStorage:', error);
      }
    }, 100);
  }, []);

  // Toggle habit completion
  const toggleHabit = useCallback((habitIndex: number, dayIndex: number) => {
    setData(prev => {
      const newData = prev.map(row => [...row]);
      if (newData[habitIndex]) {
        newData[habitIndex][dayIndex] = !newData[habitIndex][dayIndex];
      }
      saveToStorage(newData);
      return newData;
    });
  }, [saveToStorage]);

  // Calculate daily scores with memoization
  const dailyScores = useMemo(() => {
    return Array.from({ length: DAYS }, (_, dayIndex) => {
      return data.reduce((acc, habitRow) => {
        if (habitRow && habitRow[dayIndex] !== undefined) {
          return acc + (habitRow[dayIndex] ? 1 : 0);
        }
        return acc;
      }, 0);
    });
  }, [data]);

  // Calculate habit completion rates with memoization
  const habitCompletionRates = useMemo(() => {
    return DEFAULT_HABITS.map((habit, index) => {
      const habitRow = data[index] || [];
      const completed = habitRow.filter(Boolean).length;
      return {
        habit,
        completed,
        total: DAYS,
        rate: completed / DAYS
      };
    });
  }, [data]);

  // Calculate summary stats
  const totalCompleted = useMemo(() => {
    return data.flat().filter(Boolean).length;
  }, [data]);

  const totalPossible = DEFAULT_HABITS.length * DAYS;
  const overallRate = totalCompleted / totalPossible;

  // Day classification
  const dayClassification = useMemo(() => {
    return dailyScores.map(score => {
      if (score < TARGET_SCORE) return 'failed';
      if (score >= DEFAULT_HABITS.length) return 'perfect';
      return 'achieved';
    });
  }, [dailyScores]);

  const stats = useMemo(() => ({
    failed: dayClassification.filter(d => d === 'failed').length,
    achieved: dayClassification.filter(d => d === 'achieved').length,
    perfect: dayClassification.filter(d => d === 'perfect').length
  }), [dayClassification]);

  // Chart data
  const chartData = useMemo(() => {
    return dailyScores.map((score, index) => ({
      day: index + 1,
      score,
      target: TARGET_SCORE
    }));
  }, [dailyScores]);

  const pieData = useMemo(() => {
    return [
      { name: 'Fallidos', value: stats.failed, color: '#E74C3C' },
      { name: 'Logrados', value: stats.achieved, color: '#A9DFBF' },
      { name: 'Perfectos', value: stats.perfect, color: '#1E8449' }
    ].filter(d => d.value > 0);
  }, [stats]);

  // Reset all data
  const resetData = useCallback(() => {
    const newData = createDefaultData();
    setData(newData);
    saveToStorage(newData);
  }, [saveToStorage]);

  // Export data as JSON
  const exportData = useCallback(() => {
    const exportObj = { 
      habits: DEFAULT_HABITS, 
      days: DAYS, 
      data, 
      exportedAt: new Date().toISOString() 
    };
    const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'habit-tracker-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [data]);

  // Toggle dark mode
  const toggleDarkMode = useCallback(() => {
    setDarkMode(prev => !prev);
    document.documentElement.classList.toggle('dark');
  }, []);

  // Register service worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then(reg => console.log('SW registrado:', reg))
        .catch(err => console.log('Error al registrar SW:', err));
    }
  }, []);

  // Sort habits by rate for "best habit" display
  const sortedHabits = useMemo(() => {
    return [...habitCompletionRates].sort((a, b) => b.rate - a.rate);
  }, [habitCompletionRates]);

  return (
    <div className={`min-h-screen p-4 md:p-6 ${darkMode ? 'dark bg-gray-900 text-white' : 'bg-gradient-to-br from-green-50 to-white'}`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <div className="flex items-center gap-3">
            <Calendar className="h-8 w-8 text-green-600" />
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white">
              Rastreador de Hábitos 30 Días
            </h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={toggleDarkMode}>
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button variant="outline" size="sm" onClick={exportData}>
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
            <Button variant="outline" size="sm" onClick={resetData}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Reiniciar
            </Button>
          </div>
        </div>

        {/* Main Chart */}
        <Card className="mb-6 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold text-gray-700 dark:text-gray-200">
              Progreso Diario
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-48 md:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
                  <XAxis dataKey="day" stroke={darkMode ? '#9CA3AF' : '#6B7280'} fontSize={12} />
                  <YAxis domain={[0, DEFAULT_HABITS.length]} stroke={darkMode ? '#9CA3AF' : '#6B7280'} fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: darkMode ? '#1F2937' : 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px'
                    }}
                    labelStyle={{ color: darkMode ? '#F3F4F6' : '#374151' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#2ECC71" 
                    fill="#2ECC71" 
                    fillOpacity={0.3}
                    name="Puntuación"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="target" 
                    stroke="#6B7280" 
                    strokeDasharray="5 5"
                    name="Meta"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg">
            <CardContent className="p-4 text-center">
              <p className="text-sm opacity-90">Completado Total</p>
              <p className="text-3xl font-bold">{totalCompleted}</p>
              <p className="text-xs opacity-75">de {totalPossible}</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg">
            <CardContent className="p-4 text-center">
              <p className="text-sm opacity-90">Tasa de Éxito</p>
              <p className="text-3xl font-bold">{(overallRate * 100).toFixed(1)}%</p>
              <Progress value={overallRate * 100} className="mt-2 bg-white/30" />
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-lg">
            <CardContent className="p-4 text-center">
              <p className="text-sm opacity-90">Días Perfectos</p>
              <p className="text-3xl font-bold">{stats.perfect}</p>
              <p className="text-xs opacity-75">de {DAYS}</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg">
            <CardContent className="p-4 text-center">
              <p className="text-sm opacity-90">Mejor Hábito</p>
              <p className="text-lg font-bold truncate">
                {sortedHabits[0]?.habit || '-'}
              </p>
              <p className="text-xs opacity-75">
                {((sortedHabits[0]?.rate || 0) * 100).toFixed(0)}%
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          {/* Habit Tracker Table */}
          <Card className="md:col-span-2 shadow-lg overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-green-600 to-green-700 text-white">
              <CardTitle className="flex items-center justify-between">
                <span>Tabla de Hábitos</span>
                <Badge variant="secondary" className="bg-white/20 text-white">
                  {DAYS} días
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="w-full">
                <div className="min-w-max">
                  {/* Header Row */}
                  <div className="flex bg-gray-100 dark:bg-gray-800 border-b">
                    <div className="w-40 md:w-48 p-2 font-semibold text-sm sticky left-0 bg-gray-100 dark:bg-gray-800 z-10">
                      Hábitos
                    </div>
                    {Array.from({ length: DAYS }, (_, i) => (
                      <div 
                        key={i} 
                        className="w-8 h-10 flex items-center justify-center text-xs font-medium border-l border-gray-200 dark:border-gray-700"
                      >
                        {i + 1}
                      </div>
                    ))}
                    <div className="w-16 p-2 font-semibold text-sm border-l bg-gray-100 dark:bg-gray-800">
                      Total
                    </div>
                  </div>
                  
                  {/* Habit Rows */}
                  {DEFAULT_HABITS.map((habit, habitIndex) => {
                    const habitRow = data[habitIndex] || [];
                    return (
                      <div key={habitIndex} className="flex border-b hover:bg-gray-50 dark:hover:bg-gray-800/50">
                        <div className="w-40 md:w-48 p-2 text-sm sticky left-0 bg-white dark:bg-gray-900 z-10 truncate font-medium">
                          {habit}
                        </div>
                        {Array.from({ length: DAYS }, (_, dayIndex) => {
                          const isCompleted = habitRow[dayIndex] || false;
                          return (
                            <button
                              key={dayIndex}
                              onClick={() => toggleHabit(habitIndex, dayIndex)}
                              className={`w-8 h-10 flex items-center justify-center text-xs font-bold border-l transition-all duration-200
                                ${isCompleted 
                                  ? 'bg-green-500 text-white hover:bg-green-600' 
                                  : 'bg-red-50 text-red-400 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400'
                                }
                                ${dailyScores[dayIndex] >= TARGET_SCORE ? 'ring-1 ring-green-400' : ''}
                              `}
                            >
                              {isCompleted ? 'X' : '0'}
                            </button>
                          );
                        })}
                        <div className="w-16 p-2 flex items-center justify-center border-l bg-gray-50 dark:bg-gray-800 font-bold text-sm">
                          {habitRow.filter(Boolean).length}
                        </div>
                      </div>
                    );
                  })}
                  
                  {/* Score Row */}
                  <div className="flex bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 font-bold">
                    <div className="w-40 md:w-48 p-2 text-sm sticky left-0 bg-gray-100 dark:bg-gray-800 z-10">
                      Puntuación
                    </div>
                    {dailyScores.map((score, i) => (
                      <div 
                        key={i} 
                        className={`w-8 h-10 flex items-center justify-center text-xs border-l
                          ${score >= DEFAULT_HABITS.length ? 'bg-green-600 text-white' : 
                            score >= TARGET_SCORE ? 'bg-green-400 text-white' : 
                            'text-gray-600 dark:text-gray-300'}
                        `}
                      >
                        {score}
                      </div>
                    ))}
                    <div className="w-16 p-2 flex items-center justify-center border-l bg-green-600 text-white text-sm">
                      {dailyScores.reduce((a, b) => a + b, 0)}
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Right Panel */}
          <div className="space-y-6">
            {/* Pie Chart */}
            <Card className="shadow-lg">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-semibold text-gray-700 dark:text-gray-200">
                  Resumen de Días
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={70}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}`}
                        labelLine={false}
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-4 mt-2">
                  {pieData.map((item) => (
                    <div key={item.name} className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-xs text-gray-600 dark:text-gray-300">{item.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Habit Progress */}
            <Card className="shadow-lg">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-semibold text-gray-700 dark:text-gray-200">
                  Progreso por Hábito
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {habitCompletionRates.map((item, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="truncate text-gray-700 dark:text-gray-300 text-xs">{item.habit}</span>
                      <span className="text-gray-500 dark:text-gray-400 text-xs">{item.completed}/{item.total}</span>
                    </div>
                    <div className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-green-400 to-green-600 transition-all duration-300 rounded-full"
                        style={{ width: `${item.rate * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-gray-500 dark:text-gray-400 text-sm py-4">
          <p>💡 Haz clic en las celdas para marcar hábitos como completados (X) o no completados (0)</p>
          <p className="mt-1 text-xs">Los datos se guardan automáticamente en tu navegador</p>
        </footer>
      </div>
    </div>
  );
}
