import React, { useState, useEffect, useRef } from "react";
import {
  Calendar,
  Clock,
  Plus,
  CheckCircle,
  AlertCircle,
  Play,
  Pause,
  RotateCcw,
  LogOut,
  User,
  BookOpen,
  Target,
} from "lucide-react";

const DB = {
  users: [],
  tasks: [],
  sessions: [],
};

const ExamPlannerApp = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentPage, setCurrentPage] = useState("home");
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [authForm, setAuthForm] = useState({
    email: "",
    password: "",
    name: "",
  });
  const [authMode, setAuthMode] = useState("login");
  const [taskForm, setTaskForm] = useState({
    subject: "",
    task: "",
    priority: "medium",
    deadline: "",
    duration: 25,
  });
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [currentTask, setCurrentTask] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (currentUser) {
      const userTasks = DB.tasks.filter((t) => t.userId === currentUser.id);
      setTasks(userTasks);
      const userSessions = DB.sessions.filter(
        (s) => s.userId === currentUser.id
      );
      setSessions(userSessions);
      checkReminders(userTasks);
    }
  }, [currentUser]);

  useEffect(() => {
    if (isTimerRunning) {
      timerRef.current = setInterval(() => {
        if (timerSeconds === 0) {
          if (timerMinutes === 0) {
            handleTimerComplete();
          } else {
            setTimerMinutes(timerMinutes - 1);
            setTimerSeconds(59);
          }
        } else {
          setTimerSeconds(timerSeconds - 1);
        }
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isTimerRunning, timerMinutes, timerSeconds]);

  const checkReminders = (taskList) => {
    const now = new Date();
    const upcoming = taskList.filter((task) => {
      if (!task.deadline || task.completed) return false;
      const deadline = new Date(task.deadline);
      const hoursUntil = (deadline - now) / (1000 * 60 * 60);
      return hoursUntil > 0 && hoursUntil <= 24;
    });

    if (upcoming.length > 0) {
      setNotifications(
        upcoming.map((t) => ({
          id: t.id,
          message: `${t.subject}: ${t.task} is due soon!`,
          time: new Date().toLocaleTimeString(),
        }))
      );
    }
  };

  const handleAuth = () => {
    if (authMode === "register") {
      const newUser = {
        id: Date.now(),
        name: authForm.name,
        email: authForm.email,
        password: authForm.password,
      };
      DB.users.push(newUser);
      setCurrentUser(newUser);
      setCurrentPage("dashboard");
    } else {
      const user = DB.users.find(
        (u) => u.email === authForm.email && u.password === authForm.password
      );
      if (user) {
        setCurrentUser(user);
        setCurrentPage("dashboard");
      } else {
        alert("Invalid credentials");
      }
    }
    setAuthForm({ email: "", password: "", name: "" });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentPage("home");
    setTasks([]);
    setSessions([]);
  };

  const handleAddTask = () => {
    const newTask = {
      id: Date.now(),
      userId: currentUser.id,
      ...taskForm,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    DB.tasks.push(newTask);
    setTasks([...tasks, newTask]);
    setTaskForm({
      subject: "",
      task: "",
      priority: "medium",
      deadline: "",
      duration: 25,
    });
    checkReminders([...tasks, newTask]);
  };

  const toggleTaskComplete = (taskId) => {
    const updatedTasks = tasks.map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    setTasks(updatedTasks);
    DB.tasks = DB.tasks.map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
  };

  const deleteTask = (taskId) => {
    setTasks(tasks.filter((t) => t.id !== taskId));
    DB.tasks = DB.tasks.filter((t) => t.id !== taskId);
  };

  const startTimer = (task = null) => {
    setIsTimerRunning(true);
    if (task) setCurrentTask(task);
  };

  const pauseTimer = () => {
    setIsTimerRunning(false);
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimerMinutes(currentTask?.duration || 25);
    setTimerSeconds(0);
  };

  const handleTimerComplete = () => {
    setIsTimerRunning(false);
    const session = {
      id: Date.now(),
      userId: currentUser.id,
      taskId: currentTask?.id,
      duration: currentTask?.duration || 25,
      completedAt: new Date().toISOString(),
    };
    DB.sessions.push(session);
    setSessions([...sessions, session]);
    alert("Pomodoro session complete! Take a break.");
    resetTimer();
  };

  const getSortedTasks = () => {
    const priorityOrder = { high: 1, medium: 2, low: 3 };
    return [...tasks].sort(
      (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
    );
  };

  const HomePage = () => (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
      <nav
        className="bg-cream shadow-sm"
        style={{ backgroundColor: "#FFFBF5" }}
      >
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-6 h-6" style={{ color: "#6B8E7F" }} />
            <h1 className="text-2xl font-bold text-gray-800">ExamPlanner</h1>
          </div>
          <button
            onClick={() => setCurrentPage("auth")}
            className="text-white px-6 py-2 rounded-lg transition"
            style={{ backgroundColor: "#6B8E7F" }}
            onMouseOver={(e) => (e.target.style.backgroundColor = "#5A7A6B")}
            onMouseOut={(e) => (e.target.style.backgroundColor = "#6B8E7F")}
          >
            Get Started
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-800 mb-4">
            Plan Your Exam Success
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Organize tasks, track progress, and stay focused with our
            intelligent exam planner
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-xl shadow-md">
            <Target className="w-12 h-12 text-indigo-600 mb-4" />
            <h3 className="text-xl font-bold mb-2">Priority Scheduling</h3>
            <p className="text-gray-600">
              Organize your study tasks by priority and deadline to focus on
              what matters most
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md">
            <Clock className="w-12 h-12 text-indigo-600 mb-4" />
            <h3 className="text-xl font-bold mb-2">Pomodoro Timer</h3>
            <p className="text-gray-600">
              Stay focused with built-in Pomodoro sessions designed for optimal
              productivity
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md">
            <AlertCircle className="w-12 h-12 text-indigo-600 mb-4" />
            <h3 className="text-xl font-bold mb-2">Smart Reminders</h3>
            <p className="text-gray-600">
              Get timely notifications for upcoming deadlines and study sessions
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const AuthPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <BookOpen className="w-12 h-12 text-indigo-600 mx-auto mb-2" />
          <h2 className="text-2xl font-bold text-gray-800">
            {authMode === "login" ? "Welcome Back" : "Create Account"}
          </h2>
        </div>

        <div className="space-y-4">
          {authMode === "register" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>
              <input
                type="text"
                value={authForm.name}
                onChange={(e) =>
                  setAuthForm({ ...authForm, name: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={authForm.email}
              onChange={(e) =>
                setAuthForm({ ...authForm, email: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              value={authForm.password}
              onChange={(e) =>
                setAuthForm({ ...authForm, password: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <button
            onClick={handleAuth}
            className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition font-medium"
          >
            {authMode === "login" ? "Login" : "Register"}
          </button>
        </div>

        <div className="mt-4 text-center">
          <button
            onClick={() =>
              setAuthMode(authMode === "login" ? "register" : "login")
            }
            className="text-indigo-600 hover:text-indigo-700 text-sm"
          >
            {authMode === "login"
              ? "Don't have an account? Register"
              : "Already have an account? Login"}
          </button>
        </div>

        <button
          onClick={() => setCurrentPage("home")}
          className="mt-4 w-full text-gray-600 hover:text-gray-800 text-sm"
        >
          ← Back to Home
        </button>
      </div>
    </div>
  );

  const DashboardPage = () => (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            <h1 className="text-xl font-bold text-gray-800">ExamPlanner</h1>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <User className="w-5 h-5 text-gray-600" />
              <span className="text-gray-700">{currentUser.name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1 text-gray-600 hover:text-gray-800"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {notifications.length > 0 && (
          <div className="mb-6 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-yellow-600 mr-2 mt-0.5" />
              <div>
                <h3 className="font-semibold text-yellow-800">
                  Upcoming Deadlines
                </h3>
                {notifications.map((n) => (
                  <p key={n.id} className="text-yellow-700 text-sm mt-1">
                    {n.message}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Add New Task
              </h2>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={taskForm.subject}
                      onChange={(e) =>
                        setTaskForm({ ...taskForm, subject: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="e.g., Mathematics"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Priority
                    </label>
                    <select
                      value={taskForm.priority}
                      onChange={(e) =>
                        setTaskForm({ ...taskForm, priority: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Task Description
                  </label>
                  <input
                    type="text"
                    value={taskForm.task}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, task: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="e.g., Complete Chapter 5 exercises"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Deadline
                    </label>
                    <input
                      type="datetime-local"
                      value={taskForm.deadline}
                      onChange={(e) =>
                        setTaskForm({ ...taskForm, deadline: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Duration (min)
                    </label>
                    <input
                      type="number"
                      value={taskForm.duration}
                      onChange={(e) =>
                        setTaskForm({
                          ...taskForm,
                          duration: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      min="5"
                      max="120"
                    />
                  </div>
                </div>

                <button
                  onClick={handleAddTask}
                  className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition flex items-center justify-center space-x-2"
                >
                  <Plus className="w-5 h-5" />
                  <span>Add Task</span>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Your Tasks
              </h2>
              <div className="space-y-3">
                {getSortedTasks().length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No tasks yet. Add your first task above!
                  </p>
                ) : (
                  getSortedTasks().map((task) => (
                    <div
                      key={task.id}
                      className={`p-4 border rounded-lg ${
                        task.completed
                          ? "bg-gray-50 border-gray-200"
                          : "bg-white border-gray-300"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3 flex-1">
                          <button
                            onClick={() => toggleTaskComplete(task.id)}
                            className="mt-1"
                          >
                            <CheckCircle
                              className={`w-5 h-5 ${
                                task.completed
                                  ? "text-green-500 fill-green-500"
                                  : "text-gray-300"
                              }`}
                            />
                          </button>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="font-semibold text-gray-800">
                                {task.subject}
                              </span>
                              <span
                                className={`px-2 py-0.5 text-xs rounded-full ${
                                  task.priority === "high"
                                    ? "bg-red-100 text-red-700"
                                    : task.priority === "medium"
                                    ? "bg-yellow-100 text-yellow-700"
                                    : "bg-green-100 text-green-700"
                                }`}
                              >
                                {task.priority}
                              </span>
                            </div>
                            <p
                              className={`text-gray-600 ${
                                task.completed ? "line-through" : ""
                              }`}
                            >
                              {task.task}
                            </p>
                            {task.deadline && (
                              <div className="flex items-center space-x-1 mt-2 text-sm text-gray-500">
                                <Calendar className="w-4 h-4" />
                                <span>
                                  {new Date(task.deadline).toLocaleString()}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => {
                              setCurrentTask(task);
                              setTimerMinutes(task.duration);
                              setTimerSeconds(0);
                            }}
                            className="text-indigo-600 hover:text-indigo-700 p-2"
                            title="Start Pomodoro"
                          >
                            <Clock className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => deleteTask(task.id)}
                            className="text-red-600 hover:text-red-700 text-sm"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-4">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Pomodoro Timer
              </h2>

              {currentTask && (
                <div className="mb-4 p-3 bg-indigo-50 rounded-lg">
                  <p className="text-sm text-gray-600">Current Task:</p>
                  <p className="font-semibold text-gray-800">
                    {currentTask.subject}
                  </p>
                  <p className="text-sm text-gray-600">{currentTask.task}</p>
                </div>
              )}

              <div className="text-center mb-6">
                <div className="text-6xl font-bold text-indigo-600 mb-2">
                  {String(timerMinutes).padStart(2, "0")}:
                  {String(timerSeconds).padStart(2, "0")}
                </div>
                <p className="text-gray-600">Stay focused!</p>
              </div>

              <div className="flex space-x-2">
                {!isTimerRunning ? (
                  <button
                    onClick={() => startTimer()}
                    className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition flex items-center justify-center space-x-2"
                  >
                    <Play className="w-5 h-5" />
                    <span>Start</span>
                  </button>
                ) : (
                  <button
                    onClick={pauseTimer}
                    className="flex-1 bg-yellow-600 text-white py-3 rounded-lg hover:bg-yellow-700 transition flex items-center justify-center space-x-2"
                  >
                    <Pause className="w-5 h-5" />
                    <span>Pause</span>
                  </button>
                )}
                <button
                  onClick={resetTimer}
                  className="flex-1 bg-gray-600 text-white py-3 rounded-lg hover:bg-gray-700 transition flex items-center justify-center space-x-2"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="font-semibold text-gray-800 mb-2">
                  Study Statistics
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Tasks:</span>
                    <span className="font-semibold text-gray-800">
                      {tasks.length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Completed:</span>
                    <span className="font-semibold text-green-600">
                      {tasks.filter((t) => t.completed).length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Sessions:</span>
                    <span className="font-semibold text-indigo-600">
                      {sessions.length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {currentPage === "home" && <HomePage />}
      {currentPage === "auth" && <AuthPage />}
      {currentPage === "dashboard" && currentUser && <DashboardPage />}
    </div>
  );
};

export default ExamPlannerApp;
