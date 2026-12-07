
import { useEffect, useState } from "react";
import "./App.css";

const initialTasks = [
  { id: 1, name: "Study JavaScript", done: true },
  { id: 2, name: "Review React basics", done: false },
  { id: 3, name: "Practice UI Design", done: false },
];

const initialSubjects = [
  {
    id: 1,
    name: "Programming",
    description: "JavaScript & React",
    icon: "💻",
  },
  {
    id: 2,
    name: "UI/UX Design",
    description: "Design Fundamentals",
    icon: "🎨",
  },
  {
    id: 3,
    name: "Artificial Intelligence",
    description: "AI Fundamentals",
    icon: "🤖",
  },
];

function App() {
  // TASKS
  const [tasks, setTasks] = useState(() => {
    try {
      const savedTasks = localStorage.getItem("studyflow-tasks");
      return savedTasks ? JSON.parse(savedTasks) : initialTasks;
    } catch {
      return initialTasks;
    }
  });

  const [newTask, setNewTask] = useState("");

  // SUBJECTS
  const [subjects, setSubjects] = useState(() => {
    try {
      const savedSubjects = localStorage.getItem("studyflow-subjects");
      return savedSubjects
        ? JSON.parse(savedSubjects)
        : initialSubjects;
    } catch {
      return initialSubjects;
    }
  });

  const [newSubject, setNewSubject] = useState("");
  const [newSubjectDescription, setNewSubjectDescription] =
    useState("");

  // SAVE DATA
  useEffect(() => {
    localStorage.setItem("studyflow-tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(
      "studyflow-subjects",
      JSON.stringify(subjects)
    );
  }, [subjects]);

  // TASK FUNCTIONS
  const completed = tasks.filter((task) => task.done).length;

  const progress =
    tasks.length === 0
      ? 0
      : Math.round((completed / tasks.length) * 100);

  function toggleTask(id) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === id
          ? { ...task, done: !task.done }
          : task
      )
    );
  }

  function addTask(e) {
    e.preventDefault();

    const taskName = newTask.trim();

    if (!taskName) return;

    const task = {
      id: Date.now(),
      name: taskName,
      done: false,
    };

    setTasks((currentTasks) => [...currentTasks, task]);
    setNewTask("");
  }

  function deleteTask(id) {
    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== id)
    );
  }

  // SUBJECT FUNCTIONS
  function addSubject(e) {
    e.preventDefault();

    const subjectName = newSubject.trim();
    const subjectDescription = newSubjectDescription.trim();

    if (!subjectName) return;

    const subject = {
      id: Date.now(),
      name: subjectName,
      description: subjectDescription || "My new subject",
      icon: "📚",
    };

    setSubjects((currentSubjects) => [
      ...currentSubjects,
      subject,
    ]);

    setNewSubject("");
    setNewSubjectDescription("");
  }

  function deleteSubject(id) {
    setSubjects((currentSubjects) =>
      currentSubjects.filter((subject) => subject.id !== id)
    );
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2 className="logo">
          StudyFlow<span>.</span>
        </h2>

        <p className="menu-title">MENU</p>

        <nav>
          <a className="active" href="#dashboard">
            ▦ Dashboard
          </a>
          <a href="#subjects">▤ My Subjects</a>
          <a href="#tasks">✓ My Tasks</a>
          <a href="#schedule">▦ Study Schedule</a>
        </nav>

        <div className="sidebar-bottom">
          <span>✦</span> Study smarter, not harder.
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Your personal learning space.</p>
          </div>

          <div className="avatar">N</div>
        </header>

        <section className="welcome">
          <div>
            <p>LET'S GET STARTED!</p>
            <h2>Welcome back, Nody! ✨</h2>
            <span>
              Small steps every day lead to big results.
            </span>
          </div>

          <div className="welcome-icon">📚</div>
        </section>

        {/* STATISTICS */}
        <section className="stats">
          <div className="stat-card">
            <span>📖</span>
            <p>Total Subjects</p>
            <h2>{subjects.length.toString().padStart(2, "0")}</h2>
          </div>

          <div className="stat-card">
            <span>✓</span>
            <p>Completed Tasks</p>
            <h2>{completed}</h2>
          </div>

          <div className="stat-card">
            <span>⏰</span>
            <p>Study Hours</p>
            <h2>03 hrs</h2>
          </div>
        </section>

        <section className="content-grid">

          {/* TASKS */}
          <div className="panel" id="tasks">
            <div className="panel-heading">
              <h3>Today's Tasks</h3>
              <span>
                {completed}/{tasks.length} Done
              </span>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="progress-label">
              {progress}% completed
            </p>

            <form className="add-task" onSubmit={addTask}>
              <input
                type="text"
                placeholder="Add a new task..."
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                aria-label="New task name"
              />

              <button type="submit">+ Add Task</button>
            </form>

            <div className="task-list">
              {tasks.length === 0 ? (
                <p className="progress-label">
                  No tasks yet. Add your first task!
                </p>
              ) : (
                tasks.map((task) => (
                  <div className="task" key={task.id}>
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() => toggleTask(task.id)}
                      aria-label={`Complete ${task.name}`}
                    />

                    <span className={task.done ? "done" : ""}>
                      {task.name}
                    </span>

                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      aria-label={`Delete ${task.name}`}
                      title="Delete task"
                      style={{
                        marginLeft: "auto",
                        border: "none",
                        background: "transparent",
                        color: "#b45c75",
                        fontSize: "18px",
                        padding: "4px 8px",
                        cursor: "pointer",
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* SUBJECTS */}
          <div className="panel" id="subjects">
            <div className="panel-heading">
              <h3>My Subjects</h3>
              <span>{subjects.length} Subjects</span>
            </div>

            <form className="add-task" onSubmit={addSubject}>
              <input
                type="text"
                placeholder="Subject name..."
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                aria-label="New subject name"
              />

              <input
                type="text"
                placeholder="Description (optional)..."
                value={newSubjectDescription}
                onChange={(e) =>
                  setNewSubjectDescription(e.target.value)
                }
                aria-label="Subject description"
              />

              <button type="submit">+ Add Subject</button>
            </form>

            <div className="subject-list">
              {subjects.length === 0 ? (
                <p className="progress-label">
                  No subjects yet. Add your first subject!
                </p>
              ) : (
                subjects.map((subject) => (
                  <div className="subject" key={subject.id}>
                    <span className="subject-icon">
                      {subject.icon}
                    </span>

                    <div>
                      <strong>{subject.name}</strong>
                      <p>{subject.description}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteSubject(subject.id)}
                      aria-label={`Delete ${subject.name}`}
                      title="Delete subject"
                      style={{
                        marginLeft: "auto",
                        border: "none",
                        background: "transparent",
                        color: "#b45c75",
                        fontSize: "18px",
                        padding: "4px 8px",
                        cursor: "pointer",
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

        </section>

        <footer>
          Made with care by StudyFlow AI ✨
        </footer>
      </main>
    </div>
  );
}

export default App;
