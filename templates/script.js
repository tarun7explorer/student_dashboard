const API_BASE =
  typeof window !== "undefined" && window.location.hostname ? `http://localhost:5000` : `http://localhost:5000`

function qs(sel, root = document) {
  return root.querySelector(sel)
}
function qsa(sel, root = document) {
  return Array.from(root.querySelectorAll(sel))
}

function setButtonLoading(btn, loading) {
  if (!btn) return
  btn.classList.toggle("loading", !!loading)
  btn.disabled = !!loading
}

function showGlobalSpinner(show) {
  const overlay = qs("#global-spinner")
  if (!overlay) return
  overlay.classList.toggle("hidden", !show)
  overlay.setAttribute("aria-hidden", String(!show))
}

function daysUntil(dateStr) {
  const now = new Date()
  const due = new Date(dateStr)
  const diff = due.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

async function apiPost(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body || {}),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.message || `Request failed: ${res.status}`)
  }
  return res.json()
}

async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`)
  if (!res.ok) throw new Error(`Request failed: ${res.status}`)
  return res.json()
}
/* Login page logic */
;(function initLogin() {
  const form = qs("#login-form")
  if (!form) return

  form.addEventListener("submit", async (e) => {
    e.preventDefault()
    const btn = qs('button[type="submit"]', form)
    setButtonLoading(btn, true)

    const username = qs("#username", form).value.trim()
    const password = qs("#password", form).value

    try {
      const data = await apiPost("/login", { username, password })
      // store basic session info
      localStorage.setItem("studentLoggedIn", "1")
      localStorage.setItem("studentName", data?.name || username || "Student")
      window.location.href = "index.html"
    } catch (err) {
      alert("Invalid credentials. Use student / 1234")
      console.error("[v0] Login error:", err)
    } finally {
      setButtonLoading(btn, false)
    }
  })
})()

/* Dashboard page logic */
;(async function initDashboard() {
  const dash = qs(".content")
  if (!dash) return

  // Simple auth gate
  const loggedIn = localStorage.getItem("studentLoggedIn") === "1"
  if (!loggedIn) {
    window.location.href = "login.html"
    return
  }

  // Set name
  const name = localStorage.getItem("studentName") || "Student"
  const nameEl = qs("#student-name")
  if (nameEl) nameEl.textContent = name

  // Logout
  const logoutBtn = qs("#logout-btn")
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("studentLoggedIn")
      localStorage.removeItem("studentName")
      window.location.href = "login.html"
    })
  }

  // Nav buttons (basic section highlighting)
  qsa(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      qsa(".nav-item").forEach((b) => b.classList.remove("active"))
      btn.classList.add("active")
      // The layout stays the same; this is a simple visual toggle
    })
  })

  // Fetch Data
  showGlobalSpinner(true)
  const coursesStatus = qs("#courses-status")
  const tasksStatus = qs("#tasks-status")
  if (coursesStatus) coursesStatus.textContent = "Loading..."
  if (tasksStatus) tasksStatus.textContent = "Loading..."

  try {
    const [courses, tasks] = await Promise.all([apiGet("/courses"), apiGet("/tasks")])

    renderCourses(courses)
    renderTasks(tasks)

    if (coursesStatus) coursesStatus.textContent = `${courses.length} courses`
    if (tasksStatus) tasksStatus.textContent = `${tasks.length} tasks`
  } catch (err) {
    console.error("[v0] Fetch error:", err)
    if (coursesStatus) coursesStatus.textContent = "Failed to load courses"
    if (tasksStatus) tasksStatus.textContent = "Failed to load tasks"
  } finally {
    showGlobalSpinner(false)
  }
})()

function renderCourses(courses = []) {
  const list = qs("#courses-list")
  const tpl = qs("#course-card-tpl")
  if (!list || !tpl) return

  list.innerHTML = ""
  courses.forEach((course) => {
    const node = tpl.content.cloneNode(true)
    qs(".course-name", node).textContent = course.name
    qs(".course-instructor", node).textContent = course.instructor

    const fill = qs(".progress-fill", node)
    const label = qs(".progress-label", node)
    const pct = Math.max(0, Math.min(100, Number(course.progress) || 0))
    requestAnimationFrame(() => {
      fill.style.width = `${pct}%`
    })
    label.textContent = `${pct}%`

    list.appendChild(node)
  })
}

function renderTasks(tasks = []) {
  const list = qs("#tasks-list")
  const tpl = qs("#task-item-tpl")
  if (!list || !tpl) return

  list.innerHTML = ""
  tasks
    .slice()
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .forEach((task) => {
      const node = tpl.content.cloneNode(true)
      qs(".task-title", node).textContent = task.title
      qs(".task-course", node).textContent = task.course

      const dueEl = qs(".task-due", node)
      const badge = qs(".due-badge", node)

      const due = new Date(task.dueDate)
      dueEl.dateTime = due.toISOString()
      dueEl.textContent = due.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })

      const d = daysUntil(task.dueDate)
      if (d < 0) {
        badge.textContent = "Overdue"
        badge.classList.add("overdue")
      } else if (d <= 2) {
        badge.textContent = "Due soon"
        badge.classList.add("soon")
      } else {
        badge.textContent = `Due in ${d}d`
      }

      list.appendChild(node)
    })
}
