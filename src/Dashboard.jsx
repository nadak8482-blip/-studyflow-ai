
import { useEffect, useState } from "react";
import {
  BookOpen, CheckCircle2, Clock3, Target, TrendingUp,
  CalendarDays, Sparkles, Play, Pause, RotateCcw,
  Plus, Flame, Trophy, ArrowUpRight, Timer, Zap
} from "lucide-react";

import "./App.css";
import "./components/Pages.css";
import "./Dashboard.css";

const TASKS_KEY = "studyflow-tasks";
const SUBJECTS_KEY = "studyflow-subjects";
const TOTAL_KEY = "studyflow-total-seconds";
const WEEKLY_KEY = "studyflow-weekly-activity";

const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatTime = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map(v => String(v).padStart(2, "0")).join(":");
};

const formatDuration = (seconds) => {
  if (!seconds) return "0 min";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours) return `${hours}h ${minutes}m`;
  return `${minutes} min`;
};

const getWeekDays = (activity) => {
  const today = new Date();

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const key = getDateKey(date);

    return {
      key,
      name: date.toLocaleDateString("en-US", { weekday: "short" }),
      seconds: Number(activity[key]) || 0,
      isToday: key === getDateKey(today),
    };
  });
};

export default function Dashboard() {
  const [tasks, setTasks] = useState(() => readStorage(TASKS_KEY, []));
  const [subjects, setSubjects] = useState(() => readStorage(SUBJECTS_KEY, []));
  const [totalStudySeconds, setTotalStudySeconds] = useState(
    () => Number(localStorage.getItem(TOTAL_KEY)) || 0
  );
  const [weeklyActivity, setWeeklyActivity] = useState(
    () => readStorage(WEEKLY_KEY, {})
  );

  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [quickTask, setQuickTask] = useState("");

  useEffect(() => {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(SUBJECTS_KEY, JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem(TOTAL_KEY, String(totalStudySeconds));
  }, [totalStudySeconds]);

  useEffect(() => {
    localStorage.setItem(WEEKLY_KEY, JSON.stringify(weeklyActivity));
  }, [weeklyActivity]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setSessionSeconds(seconds => seconds + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning]);

  const completedTasks = tasks.filter(
    task => task.done || task.completed
  ).length;

  const pendingTasks = tasks.filter(
    task => !task.done && !task.completed
  );

  const totalTasks = tasks.length;

  const taskProgress = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  const todayKey = getDateKey(new Date());
  const todaySeconds = Number(weeklyActivity[todayKey]) || 0;
  const weekDays = getWeekDays(weeklyActivity);

  const weeklyTotal = weekDays.reduce(
    (sum, day) => sum + day.seconds, 0
  );

  const activeDays = weekDays.filter(day => day.seconds > 0).length;

  const maxActivity = Math.max(
    ...weekDays.map(day => day.seconds),
    3600
  );

  const bestDay = weekDays.reduce(
    (best, day) => day.seconds > best.seconds ? day : best,
    { name: "—", seconds: 0 }
  );

  const saveSession = () => {
    if (sessionSeconds > 0) {
      setTotalStudySeconds(previous => previous + sessionSeconds);

      setWeeklyActivity(previous => ({
        ...previous,
        [todayKey]: (Number(previous[todayKey]) || 0) + sessionSeconds,
      }));

      setSessionSeconds(0);
    }

    setIsRunning(false);
  };

  const addQuickTask = (event) => {
    event.preventDefault();
    const taskName = quickTask.trim();
    if (!taskName) return;

    setTasks(previous => [
      ...previous,
      {
        id: Date.now(),
        name: taskName,
        title: taskName,
        done: false,
        completed: false,
      },
    ]);

    setQuickTask("");
  };

  const toggleTask = (taskId) => {
    setTasks(previous => previous.map(task => {
      if (task.id !== taskId) return task;
      const next = !(task.done || task.completed);
      return { ...task, done: next, completed: next };
    }));
  };

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="dashboard-page df-dashboard">

      {/* WELCOME */}
      <section className="df-welcome">
        <div className="df-welcome-content">
          <span className="df-date">
            <CalendarDays size={15} /> {currentDate}
          </span>
          <h1>Welcome back! <span>✨</span></h1>
          <p>Your goals are waiting. Make today count!</p>
          <div className="df-welcome-note">
            <Sparkles size={16} />
            Small steps. Big achievements.
          </div>
        </div>

        <div className="df-welcome-art">
          <div className="df-art-circle">
            <BookOpen size={52} />
          </div>
          <Sparkles className="df-art-sparkle one" size={25} />
          <Sparkles className="df-art-sparkle two" size={17} />
        </div>
      </section>

      {/* STATISTICS */}
      <section className="df-stats">
        <div className="df-stat-card">
          <div className="df-stat-top">
            <div className="df-stat-icon purple"><BookOpen /></div>
            <ArrowUpRight size={19} className="df-stat-arrow" />
          </div>
          <span>Total Subjects</span>
          <strong>{subjects.length}</strong>
          <small>Your learning journey</small>
        </div>

        <div className="df-stat-card">
          <div className="df-stat-top">
            <div className="df-stat-icon pink"><CheckCircle2 /></div>
            <ArrowUpRight size={19} className="df-stat-arrow" />
          </div>
          <span>Completed Tasks</span>
          <strong>{completedTasks}</strong>
          <small>{taskProgress}% completion rate</small>
        </div>

        <div className="df-stat-card">
          <div className="df-stat-top">
            <div className="df-stat-icon blue"><Clock3 /></div>
            <ArrowUpRight size={19} className="df-stat-arrow" />
          </div>
          <span>Total Study Time</span>
          <strong className="df-stat-time">{formatDuration(totalStudySeconds)}</strong>
          <small>Time invested in yourself</small>
        </div>

        <div className="df-stat-card">
          <div className="df-stat-top">
            <div className="df-stat-icon orange"><Flame /></div>
            <ArrowUpRight size={19} className="df-stat-arrow" />
          </div>
          <span>Active Days</span>
          <strong>{activeDays}<small className="df-out-of">/7</small></strong>
          <small>This week's activity</small>
        </div>
      </section>

      {/* CHART AND PROGRESS */}
      <section className="df-main-grid">

        <div className="df-panel df-weekly">
          <div className="df-panel-heading">
            <div>
              <span className="df-eyebrow"><TrendingUp size={14} /> YOUR PROGRESS</span>
              <h2>Weekly Study Activity</h2>
              <p>Your study performance over the last 7 days</p>
            </div>
            <div className="df-week-total">
              <strong>{formatDuration(weeklyTotal)}</strong>
              <span>This week</span>
            </div>
          </div>

          <div className="df-chart-summary">
            <div><span>Active days</span><strong>{activeDays} days</strong></div>
            <div><span>Best day</span><strong>{bestDay.name}</strong></div>
            <div><span>Today</span><strong>{formatDuration(todaySeconds)}</strong></div>
          </div>

          <div className="df-chart">
            {weekDays.map(day => {
              const height = day.seconds > 0
                ? Math.max((day.seconds / maxActivity) * 100, 7)
                : 3;

              return (
                <div className="df-chart-day" key={day.key}>
                  <div className="df-bar-space">
                    <span className="df-bar-tooltip">
                      {day.seconds ? formatDuration(day.seconds) : "No study"}
                    </span>
                    <div
                      className={`df-bar ${day.isToday ? "is-today" : ""} ${day.seconds === 0 ? "is-empty" : ""}`}
                      style={{ height: `${height}%` }}
                    />
                  </div>
                  <span className={`df-day-label ${day.isToday ? "active" : ""}`}>
                    {day.isToday ? "Today" : day.name}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="df-chart-insight">
            <Sparkles size={17} />
            <span>
              {weeklyTotal > 0
                ? `Great work! Your best study day was ${bestDay.name}. Keep it up!`
                : "Start a study session and your weekly progress will appear here."}
            </span>
          </div>
        </div>

        <div className="df-panel df-progress-panel">
          <div className="df-panel-heading">
            <div>
              <span className="df-eyebrow"><Target size={14} /> YOUR GOALS</span>
              <h2>Task Progress</h2>
              <p>Keep moving forward</p>
            </div>
          </div>

          <div
            className="df-progress-ring"
            style={{
              background: `conic-gradient(#8757d5 ${taskProgress * 3.6}deg, #eee9f6 0deg)`,
            }}
          >
            <div className="df-ring-center">
              <strong>{taskProgress}%</strong>
              <span>Completed</span>
            </div>
          </div>

          <div className="df-progress-legend">
            <div><i className="done" /> Completed <strong>{completedTasks}</strong></div>
            <div><i className="remaining" /> Remaining <strong>{pendingTasks.length}</strong></div>
          </div>

          <div className="df-progress-message">
            <Trophy size={19} />
            <span>
              {taskProgress === 100 && totalTasks > 0
                ? "Amazing! You completed all your tasks!"
                : "Every completed task is a win!"}
            </span>
          </div>
        </div>
      </section>

      {/* TIMER AND TASKS */}
      <section className="df-main-grid df-bottom-grid">

        <div className="df-panel df-timer-panel">
          <div className="df-panel-heading">
            <div>
              <span className="df-eyebrow"><Zap size={14} /> FOCUS MODE</span>
              <h2>Study Timer</h2>
              <p>Focus on one thing at a time</p>
            </div>
            <div className="df-timer-icon"><Timer size={23} /></div>
          </div>

          <div className="df-timer-display">{formatTime(sessionSeconds)}</div>

          <div className="df-timer-status">
            <i className={isRunning ? "running" : ""} />
            {isRunning ? "Focus session is running" : "Ready when you are"}
          </div>

          <div className="df-timer-actions">
            {!isRunning ? (
              <button className="df-start-btn" onClick={() => setIsRunning(true)}>
                <Play size={17} fill="currentColor" /> Start Studying
              </button>
            ) : (
              <button className="df-start-btn" onClick={saveSession}>
                <Pause size={17} fill="currentColor" /> Finish & Save
              </button>
            )}

            <button
              className="df-reset-btn"
              onClick={() => {
                setIsRunning(false);
                setSessionSeconds(0);
              }}
              title="Reset timer"
            >
              <RotateCcw size={18} />
            </button>
          </div>

          <div className="df-today-time">
            <CalendarDays size={16} />
            <span>Today's saved time</span>
            <strong>{formatDuration(todaySeconds)}</strong>
          </div>
        </div>

        <div className="df-panel df-tasks-panel">
          <div className="df-panel-heading">
            <div>
              <span className="df-eyebrow"><CheckCircle2 size={14} /> STAY ORGANIZED</span>
              <h2>My Tasks</h2>
              <p>Your next steps start here</p>
            </div>
            <span className="df-task-count">{pendingTasks.length} left</span>
          </div>

          <form className="df-add-task" onSubmit={addQuickTask}>
            <input
              value={quickTask}
              onChange={event => setQuickTask(event.target.value)}
              placeholder="Add a new task..."
              aria-label="New task"
            />
            <button type="submit" aria-label="Add task"><Plus size={20} /></button>
          </form>

          <div className="df-task-list">
            {tasks.length === 0 ? (
              <div className="df-empty">
                <Sparkles size={25} />
                <p>No tasks yet. Add your first task!</p>
              </div>
            ) : (
              tasks.slice(0, 5).map(task => {
                const done = task.done || task.completed;
                return (
                  <div className={`df-task-row ${done ? "completed" : ""}`} key={task.id}>
                    <button
                      className={`df-task-check ${done ? "checked" : ""}`}
                      onClick={() => toggleTask(task.id)}
                      aria-label="Toggle task completion"
                    >
                      {done && <CheckCircle2 size={17} />}
                    </button>
                    <span>{task.name || task.title || "Untitled task"}</span>
                    {done && <small>Done</small>}
                  </div>
                );
              })
            )}
          </div>

          <div className="df-task-footer">
            <div><span>{completedTasks} of {totalTasks} completed</span><strong>{taskProgress}%</strong></div>
            <div className="df-task-track">
              <div style={{ width: `${taskProgress}%` }} />
            </div>
          </div>
        </div>
      </section>

      {/* SUBJECTS */}
      <section className="df-panel df-subjects-panel">
        <div className="df-panel-heading">
          <div>
            <span className="df-eyebrow"><BookOpen size={14} /> YOUR LEARNING</span>
            <h2>My Subjects</h2>
            <p>Keep all your learning topics organized</p>
          </div>
          <span className="df-task-count">{subjects.length} subjects</span>
        </div>

        {subjects.length === 0 ? (
          <div className="df-empty-subjects">
            <BookOpen size={29} />
            <h3>Your learning journey starts here</h3>
            <p>Add subjects from the My Subjects page and they will appear here.</p>
          </div>
        ) : (
          <div className="df-subject-grid">
            {subjects.slice(0, 4).map((subject, index) => (
              <div className="df-subject-card" key={subject.id}>
                <div className={`df-subject-icon subject-${index % 4}`}>
                  <BookOpen size={22} />
                </div>
                <div>
                  <h3>{subject.name || subject.title || "Untitled subject"}</h3>
                  <p>{subject.description || "Keep learning and growing"}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MOTIVATION */}
      <section className="df-motivation">
        <div className="df-motivation-icon"><Sparkles size={25} /></div>
        <div>
          <span>A LITTLE REMINDER</span>
          <h3>Progress, not perfection.</h3>
          <p>You don't have to do everything today. Just take one small step forward.</p>
        </div>
        <Flame className="df-motivation-flame" size={39} />
      </section>
    </div>
  );
}
