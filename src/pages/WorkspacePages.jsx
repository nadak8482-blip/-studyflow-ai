
import { useEffect, useMemo, useState } from "react";
import {
  BookOpen, CheckCircle2, Clock, Gift, Target,
  Trash2, Plus, Play, Pause, RotateCcw,
  Sparkles, Trophy, Zap, Brain, Star,
  TrendingUp, CalendarDays, Flame, BarChart3,
  CircleCheck, Hourglass, Award
} from "lucide-react";

import { useStudyflowStorage } from "../utils/useStudyflowStorage";

/* =========================================
   DEFAULT DATA & HELPERS
========================================= */

const defaultSubjects = [];
const defaultTasks = [];
function isTaskDone(task) {
  return Boolean(task.done || task.completed);
}

function getTaskName(task) {
  return task.name || task.title || "Untitled task";
}

function getDateKey(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function getLastSevenDays(activity = {}) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const key = getDateKey(date);

    return {
      key,
      label: date.toLocaleDateString("en", { weekday: "short" }),
      seconds: Math.max(0, Number(activity[key] || 0)),
      today: index === 6,
    };
  });
}

function formatDuration(seconds = 0) {
  const safeSeconds = Math.max(0, Number(seconds) || 0);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);

  return `${hours}h ${minutes}m`;
}

/* =========================================
   SHARED COMPONENTS
========================================= */

function Heading({ eyebrow, title, description }) {
  return (
    <div className="workspace-heading">
      <span className="workspace-eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}

function StatCard({ icon: Icon, title, value, note }) {
  return (
    <article className="workspace-card visual-stat">
      <div className="visual-stat-icon">
        <Icon size={21} />
      </div>
      <span>{title}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  );
}

function ProgressBar({ value }) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-valuenow={safeValue}
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div
        className="progress-fill"
        style={{ width: `${safeValue}%` }}
      />
    </div>
  );
}

function DonutChart({
  value = 0,
  label = "Complete",
  color = "#9270dc",
}) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));
  const circumference = 2 * Math.PI * 48;
  const offset = circumference - (safeValue / 100) * circumference;

  return (
    <div className="study-donut">
      <svg
        viewBox="0 0 120 120"
        role="img"
        aria-label={`${safeValue}% ${label}`}
      >
        <circle
          cx="60"
          cy="60"
          r="48"
          fill="none"
          stroke="#eee8f8"
          strokeWidth="11"
        />
        <circle
          cx="60"
          cy="60"
          r="48"
          fill="none"
          stroke={color}
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 60 60)"
          className="donut-progress"
        />
      </svg>

      <div className="study-donut-center">
        <strong>{safeValue}%</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

function WeeklyChart({ activity = {} }) {
  const days = useMemo(
    () => getLastSevenDays(activity),
    [activity]
  );

  const max = Math.max(...days.map(day => day.seconds), 3600);
  const total = days.reduce((sum, day) => sum + day.seconds, 0);

  return (
    <section className="workspace-card visual-chart-card weekly-panel">
      <div className="visual-card-heading">
        <div>
          <span className="workspace-eyebrow">YOUR ACTIVITY</span>
          <h2>Weekly study activity</h2>
        </div>

        <div className="chart-heading-icon">
          <BarChart3 size={21} />
        </div>
      </div>

      <div className="weekly-visual-chart">
        {days.map(day => {
          const height = day.seconds
            ? Math.max(7, (day.seconds / max) * 100)
            : 3;

          return (
            <div className="weekly-visual-day" key={day.key}>
              <div className="weekly-visual-bar-area">
                <span className="weekly-visual-value">
                  {day.seconds
                    ? `${Math.floor(day.seconds / 60)}m`
                    : "—"}
                </span>

                <div
                  className={`weekly-visual-bar ${day.today ? "is-today" : ""}`}
                  style={{ height: `${height}%` }}
                  title={`${day.label}: ${Math.floor(day.seconds / 60)} minutes`}
                />
              </div>

              <span className={day.today ? "today-label" : ""}>
                {day.label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="visual-chart-footer">
        <span>
          <Clock size={15} />
          Total this week
        </span>
        <strong>{formatDuration(total)}</strong>
      </div>
    </section>
  );
}

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="workspace-empty">
      <Icon size={35} />
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

function SectionHeading({ eyebrow, title, count }) {
  return (
    <div className="visual-section-heading">
      <div>
        <span className="workspace-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>

      {count !== undefined && (
        <span className="visual-count">{count}</span>
      )}
    </div>
  );
}

/* =========================================
   MY SUBJECTS
========================================= */

export function SubjectsPage() {
  const [subjects, setSubjects] = useStudyflowStorage(
    "studyflow-subjects",
    defaultSubjects
  );

  const [name, setName] = useState("");

  const colors = ["purple", "pink", "blue"];

  function addSubject(e) {
    e.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName) return;

    setSubjects(prev => [
      ...prev,
      {
        id: Date.now(),
        name: trimmedName,
        color: colors[prev.length % colors.length],
      },
    ]);

    setName("");
  }

  function deleteSubject(id) {
    setSubjects(prev => prev.filter(subject => subject.id !== id));
  }

  return (
    <div className="workspace-page">
      <Heading
        eyebrow="YOUR LEARNING SPACE"
        title="My Subjects 📚"
        description="Every subject is a new opportunity to grow."
      />

      <div className="workspace-stats">
        <StatCard
          icon={BookOpen}
          title="Your subjects"
          value={subjects.length}
          note="Learning spaces"
        />

        <StatCard
          icon={Sparkles}
          title="Learning library"
          value={subjects.length > 0 ? "Active" : "Empty"}
          note="Your learning journey"
        />

        <StatCard
          icon={Target}
          title="Next step"
          value={subjects.length === 0 ? "Start" : "Keep going"}
          note="One topic at a time"
        />
      </div>

      <form className="workspace-form" onSubmit={addSubject}>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Enter a new subject..."
          aria-label="New subject name"
        />

        <button type="submit">
          <Plus size={18} />
          Add Subject
        </button>
      </form>

      <SectionHeading
        eyebrow="YOUR COLLECTION"
        title="Learning library"
        count={`${subjects.length} subjects`}
      />

      {subjects.length > 0 ? (
        <div className="workspace-grid">
          {subjects.map((subject, index) => {
            const color = subject.color || colors[index % 3];

            return (
              <article
                className={`workspace-card subject-card subject-${color}`}
                key={subject.id}
              >
                <div className="subject-card-top">
                  <div className="subject-icon">
                    <BookOpen size={25} />
                  </div>

                  <span className="subject-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <span className="workspace-eyebrow">
                  LEARNING SUBJECT
                </span>

                <h3>{subject.name}</h3>

                <p className="subject-card-caption">
                  Your space to learn, practice and improve.
                </p>

                <div className="subject-card-bottom">
                  <span>
                    <Sparkles size={14} />
                    Keep growing
                  </span>

                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => deleteSubject(subject.id)}
                    aria-label={`Delete ${subject.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={BookOpen}
          title="Your learning space is waiting!"
          description="Add your first subject to get started."
        />
      )}
    </div>
  );
}

/* =========================================
   MY TASKS
========================================= */

export function TasksPage() {
  const [tasks, setTasks] = useStudyflowStorage(
    "studyflow-tasks",
    defaultTasks
  );

  const [name, setName] = useState("");

  const completed = tasks.filter(isTaskDone).length;
  const pending = tasks.length - completed;

  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const points = completed * 10;

  function addTask(e) {
    e.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName) return;

    setTasks(prev => [
      ...prev,
      {
        id: Date.now(),
        name: trimmedName,
        done: false,
        completed: false,
      },
    ]);

    setName("");
  }

  function toggleTask(id) {
    setTasks(prev =>
      prev.map(task => {
        if (task.id !== id) return task;

        const nextDone = !isTaskDone(task);

        return {
          ...task,
          done: nextDone,
          completed: nextDone,
        };
      })
    );
  }

  function deleteTask(id) {
    setTasks(prev => prev.filter(task => task.id !== id));
  }

  return (
    <div className="workspace-page">
      <Heading
        eyebrow="STAY PRODUCTIVE"
        title="My Tasks ✨"
        description="Small steps lead to big achievements."
      />

      <div className="workspace-stats">
        <StatCard
          icon={Target}
          title="Total tasks"
          value={tasks.length}
          note="All your tasks"
        />

        <StatCard
          icon={CheckCircle2}
          title="Completed"
          value={completed}
          note="Tasks finished"
        />

        <StatCard
          icon={Zap}
          title="Earned points"
          value={points}
          note="10 points per completed task"
        />
      </div>

      <div className="workspace-card task-visual-overview">
        <div className="task-overview-content">
          <span className="workspace-eyebrow">
            YOUR DAILY PROGRESS
          </span>

          <h2>{progress}% completed</h2>

          <p>
            {progress === 100 && tasks.length > 0
              ? "Amazing! You completed everything! 🎉"
              : completed > 0
                ? "Great work! Keep your momentum going ✨"
                : "Your next achievement starts with one task!"}
          </p>

          <ProgressBar value={progress} />

          <div className="task-legend">
            <span>
              <i className="legend-complete" />
              {completed} completed
            </span>

            <span>
              <i className="legend-pending" />
              {pending} remaining
            </span>
          </div>
        </div>

        <div className="task-overview-chart">
          <DonutChart value={progress} label="Done" />
        </div>
      </div>

      <form className="workspace-form" onSubmit={addTask}>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="What do you need to do?"
          aria-label="New task"
        />

        <button type="submit">
          <Plus size={18} />
          Add Task
        </button>
      </form>

      <SectionHeading
        eyebrow="YOUR CHECKLIST"
        title="Task list"
        count={`${pending} left`}
      />

      {tasks.length > 0 ? (
        <div className="workspace-task-list">
          {tasks.map(task => {
            const done = isTaskDone(task);

            return (
              <div
                className={`workspace-task ${done ? "task-finished" : ""}`}
                key={task.id}
              >
                <label>
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => toggleTask(task.id)}
                  />

                  <span className={done ? "completed" : ""}>
                    {getTaskName(task)}
                  </span>
                </label>

                {done && (
                  <span className="task-done-label">
                    <CheckCircle2 size={14} />
                    Done
                  </span>
                )}

                <button
                  type="button"
                  className="delete-btn"
                  onClick={() => deleteTask(task.id)}
                  aria-label={`Delete ${getTaskName(task)}`}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Sparkles}
          title="Fresh start!"
          description="Add a task and make today count."
        />
      )}
    </div>
  );
}

/* =========================================
   STUDY TIMER
========================================= */

export function TimerPage() {
  const [seconds, setSeconds] = useStudyflowStorage(
    "studyflow-timer-seconds",
    0
  );

  const [running, setRunning] = useState(false);

  const [totalSeconds, setTotalSeconds] = useStudyflowStorage(
    "studyflow-total-seconds",
    0
  );

  const [, setWeeklyActivity] = useStudyflowStorage(
    "studyflow-weekly-activity",
    {}
  );

  useEffect(() => {
    if (!running) return;

    const interval = setInterval(() => {
      setSeconds(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [running, setSeconds]);

  const hours = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  const circumference = 2 * Math.PI * 105;
  const elapsed = seconds % 3600;
  const ringOffset = circumference - (elapsed / 3600) * circumference;

  function finishSession() {
    setRunning(false);

    if (seconds > 0) {
      setTotalSeconds(prev => Number(prev || 0) + seconds);

      const today = getDateKey();

      setWeeklyActivity(prev => ({
        ...prev,
        [today]: Number(prev[today] || 0) + seconds,
      }));
    }

    setSeconds(0);
  }

  function resetTimer() {
    setRunning(false);
    setSeconds(0);
  }

  return (
    <div className="workspace-page">
      <Heading
        eyebrow="FOCUS MODE"
        title="Study Timer ⏱️"
        description="One focused session can make a big difference."
      />

      <div className="workspace-timer enhanced-timer">
        <div className="timer-icon">
          <Brain size={32} />
        </div>

        <span className="workspace-eyebrow">
          {running ? "FOCUS SESSION IN PROGRESS" : "READY TO FOCUS?"}
        </span>

        <div className="timer-ring">
          <svg viewBox="0 0 240 240" aria-hidden="true">
            <circle
              cx="120"
              cy="120"
              r="105"
              fill="none"
              stroke="#eee8f8"
              strokeWidth="9"
            />

            <circle
              cx="120"
              cy="120"
              r="105"
              fill="none"
              stroke="#9874df"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={ringOffset}
              transform="rotate(-90 120 120)"
              className="timer-ring-progress"
            />
          </svg>

          <div className="timer-ring-content">
            <span>{running ? "FOCUSING" : "YOUR FOCUS TIME"}</span>
            <strong>{hours}:{minutes}:{secs}</strong>
            <small>
              {running ? "Keep it up ✨" : "Every minute counts"}
            </small>
          </div>
        </div>

        <p>
          {running
            ? "You're doing great. Keep focusing! ✨"
            : "Take a breath and start when you're ready."}
        </p>

        <div className="timer-actions">
          <button
            type="button"
            onClick={() => setRunning(prev => !prev)}
          >
            {running ? (
              <>
                <Pause size={18} />
                Pause
              </>
            ) : (
              <>
                <Play size={18} />
                Start Focus
              </>
            )}
          </button>

          <button type="button" onClick={finishSession}>
            <CheckCircle2 size={18} />
            Finish & Save
          </button>

          <button
            type="button"
            className="timer-reset-button"
            onClick={resetTimer}
          >
            <RotateCcw size={17} />
            Reset
          </button>
        </div>

        <div className="timer-total">
          <Clock size={17} />
          Total study time: {formatDuration(totalSeconds)}
        </div>
      </div>

      <div className="workspace-stats timer-stat-row">
        <StatCard
          icon={Hourglass}
          title="Current session"
          value={`${Math.floor(seconds / 60)} min`}
          note="Time in this session"
        />

        <StatCard
          icon={Clock}
          title="Total study time"
          value={`${(totalSeconds / 3600).toFixed(1)}h`}
          note="Saved study time"
        />

        <StatCard
          icon={Flame}
          title="Keep going"
          value={seconds > 0 ? "Great!" : "Ready"}
          note="Build your focus habit"
        />
      </div>
    </div>
  );
}

/* =========================================
   ANALYTICS
========================================= */

export function AnalyticsPage() {
  const [tasks] = useStudyflowStorage(
    "studyflow-tasks",
    defaultTasks
  );

  const [subjects] = useStudyflowStorage(
    "studyflow-subjects",
    defaultSubjects
  );

  const [totalSeconds] = useStudyflowStorage(
    "studyflow-total-seconds",
    0
  );

  const [weeklyActivity] = useStudyflowStorage(
    "studyflow-weekly-activity",
    {}
  );

  const completed = tasks.filter(isTaskDone).length;
  const pending = tasks.length - completed;

  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const lastSevenDays = useMemo(
    () => getLastSevenDays(weeklyActivity),
    [weeklyActivity]
  );

  const activeDays = lastSevenDays.filter(
    day => day.seconds > 0
  ).length;

  const weeklyTotal = lastSevenDays.reduce(
    (sum, day) => sum + day.seconds,
    0
  );

  return (
    <div className="workspace-page">
      <Heading
        eyebrow="YOUR PROGRESS"
        title="Analytics 📊"
        description="See your progress and celebrate every step."
      />

      <div className="workspace-stats">
        <StatCard
          icon={CheckCircle2}
          title="Completed tasks"
          value={completed}
          note="Tasks finished"
        />

        <StatCard
          icon={BookOpen}
          title="Subjects"
          value={subjects.length}
          note="Learning spaces"
        />

        <StatCard
          icon={Clock}
          title="Study hours"
          value={`${(totalSeconds / 3600).toFixed(1)}h`}
          note="Total saved time"
        />
      </div>

      <div className="analytics-visual-grid">
        <div className="workspace-card analytics-donut-card">
          <span className="workspace-eyebrow">
            TASK PERFORMANCE
          </span>

          <h2>Task completion</h2>

          <DonutChart value={progress} label="Complete" />

          <div className="analytics-legend">
            <span>
              <i className="legend-complete" />
              {completed} completed
            </span>

            <span>
              <i className="legend-pending" />
              {pending} remaining
            </span>
          </div>

          <p>
            {completed} completed out of {tasks.length} tasks
          </p>
        </div>

        <div className="workspace-card analytics-highlight-card">
          <div className="analytics-highlight-icon">
            <TrendingUp size={23} />
          </div>

          <span className="workspace-eyebrow">
            YOUR STUDY MOMENTUM
          </span>

          <h2>{activeDays} days</h2>

          <p>
            Days with recorded study activity in the last 7 days.
          </p>

          <div className="analytics-highlight-bottom">
            <span>
              <CalendarDays size={16} />
              This week's recorded time
            </span>

            <strong>{formatDuration(weeklyTotal)}</strong>
          </div>
        </div>
      </div>

      <WeeklyChart activity={weeklyActivity} />

      <div className="workspace-card analytics-message">
        <Sparkles size={21} />

        {progress === 100 && tasks.length > 0
          ? "Perfect! You finished all your tasks!"
          : progress >= 50
            ? "You're making wonderful progress. Keep going!"
            : "Your journey is just beginning. Every task counts!"}
      </div>
    </div>
  );
}

/* =========================================
   MY REWARDS
========================================= */

export function RewardsPage() {
  const [tasks] = useStudyflowStorage(
    "studyflow-tasks",
    defaultTasks
  );

  const completed = tasks.filter(isTaskDone).length;
  const points = completed * 10;

  const badges = [
    {
      title: "First Step",
      description: "Complete your first task",
      target: 1,
      icon: Star,
    },
    {
      title: "Getting Started",
      description: "Complete 5 tasks",
      target: 5,
      icon: Zap,
    },
    {
      title: "Super Learner",
      description: "Complete 10 tasks",
      target: 10,
      icon: Trophy,
    },
    {
      title: "Task Champion",
      description: "Complete 20 tasks",
      target: 20,
      icon: Award,
    },
  ];

  const unlocked = badges.filter(
    badge => completed >= badge.target
  ).length;

  const nextBadge = badges.find(
    badge => completed < badge.target
  );

  const rewardProgress = (unlocked / badges.length) * 100;

  return (
    <div className="workspace-page">
      <Heading
        eyebrow="CELEBRATE YOUR EFFORT"
        title="My Rewards 🎁"
        description="Your effort deserves to be celebrated."
      />

      <div className="workspace-card reward-card enhanced-reward-card">
        <div className="reward-icon">
          <Gift size={38} />
        </div>

        <span className="workspace-eyebrow">
          YOUR TOTAL POINTS
        </span>

        <h2>{points} Points</h2>

        <p>
          You've completed {completed} tasks. Keep growing!
        </p>

        <div
          className="reward-progress"
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
            textAlign: "center",
          }}
        >
          <span
            className="reward-progress-label"
            style={{
              display: "block",
              width: "100%",
              textAlign: "center",
              margin: "0 auto",
            }}
          >
            {unlocked} of {badges.length} badges unlocked
          </span>

          <div style={{ width: "100%" }}>
            <ProgressBar value={rewardProgress} />
          </div>
        </div>
      </div>

      {nextBadge && (
        <div className="workspace-card next-reward-card">
          <div className="next-reward-icon">
            <Target size={22} />
          </div>

          <div className="next-reward-content">
            <span className="workspace-eyebrow">
              NEXT ACHIEVEMENT
            </span>

            <h3>{nextBadge.title}</h3>

            <p>
              {Math.max(0, nextBadge.target - completed)} more
              completed tasks to unlock this badge.
            </p>
          </div>
        </div>
      )}

      <SectionHeading
        eyebrow="YOUR MILESTONES"
        title="Achievements 🏆"
        count={`${unlocked} unlocked`}
      />

      <div className="workspace-grid rewards-visual-grid">
        {badges.map(badge => {
          const Icon = badge.icon;
          const isUnlocked = completed >= badge.target;

          return (
            <article
              className={`workspace-card achievement-card ${
                isUnlocked ? "unlocked" : "locked"
              }`}
              key={badge.title}
            >
              <div className="achievement-icon">
                <Icon size={28} />
              </div>

              <div className="achievement-info">
                <h3>{badge.title}</h3>
                <p>{badge.description}</p>

                <span className="achievement-status">
                  {isUnlocked ? (
                    <>
                      <CircleCheck size={14} />
                      Unlocked
                    </>
                  ) : (
                    `${completed}/${badge.target} tasks`
                  )}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {unlocked === badges.length && (
        <div className="workspace-card all-rewards-message">
          <Trophy size={23} />
          You've unlocked every achievement. Amazing progress!
        </div>
      )}
    </div>
  );
}
