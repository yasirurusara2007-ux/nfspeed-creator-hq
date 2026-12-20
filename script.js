
/* =========================================================
   NFSPEED CREATOR HQ
   Main JavaScript
   Version 1.1 — Navigation Fixed
========================================================= */

const STORAGE_KEY = "nfspeed_creator_hq_v1";

/* =========================
   1. DEFAULT DATA
========================= */

const defaultData = {
  stats: {
    views: 0,
    likes: 0,
    subscribers: 0,
    videos: 0
  },

  ideas: [],
  production: [],
  schedule: [],
  published: [],

  checkins: {},
  challengeDay: 1,
  challengeStartDate: new Date().toISOString().slice(0, 10),

  skills: [],
  aiMode: "assistant"
};

function cloneDefaultData() {
  return JSON.parse(JSON.stringify(defaultData));
}

let appData = loadData();

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return cloneDefaultData();

    const parsed = JSON.parse(saved);

    return {
      ...cloneDefaultData(),
      ...parsed,

      stats: {
        ...defaultData.stats,
        ...(parsed.stats || {})
      },

      ideas: Array.isArray(parsed.ideas) ? parsed.ideas : [],
      production: Array.isArray(parsed.production) ? parsed.production : [],
      schedule: Array.isArray(parsed.schedule) ? parsed.schedule : [],
      published: Array.isArray(parsed.published) ? parsed.published : [],
      checkins: parsed.checkins || {},
      skills: Array.isArray(parsed.skills) ? parsed.skills : []
    };

  } catch (error) {
    console.error("Could not load Creator HQ data:", error);
    return cloneDefaultData();
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
    return true;

  } catch (error) {
    console.error("Could not save Creator HQ data:", error);
    showMessage("Could not save. Check your browser storage.", "error");
    return false;
  }
}

/* =========================
   2. HELPERS
========================= */

const $ = (selector, parent = document) =>
  parent.querySelector(selector);

const $$ = (selector, parent = document) =>
  [...parent.querySelectorAll(selector)];

function uid() {
  return Date.now().toString(36) +
    Math.random().toString(36).slice(2, 8);
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function number(value) {
  return Number(value) || 0;
}

function formatNumber(value) {
  return number(value).toLocaleString();
}

function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();

  return new Date(now.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
}

function showMessage(message, type = "success") {
  let box = $("#hqGlobalMessage");

  if (!box) {
    box = document.createElement("div");
    box.id = "hqGlobalMessage";

    Object.assign(box.style, {
      position: "fixed",
      top: "85px",
      left: "50%",
      transform: "translateX(-50%)",
      zIndex: "3000",
      width: "min(90%, 420px)"
    });

    document.body.appendChild(box);
  }

  box.className = `hq-message ${type}`;
  box.textContent = message;
  box.style.display = "block";

  clearTimeout(box.hideTimer);

  box.hideTimer = setTimeout(() => {
    box.style.display = "none";
  }, 3000);
}

function button(label, action, variant = "secondary") {
  return `
    <button type="button"
      class="hq-button ${variant}"
      data-action="${action}">
      ${label}
    </button>
  `;
}

function field(label, name, value = "", type = "text", placeholder = "") {
  return `
    <div class="hq-form-group">
      <label>${escapeHTML(label)}</label>
      <input
        class="hq-input"
        name="${escapeHTML(name)}"
        type="${escapeHTML(type)}"
        value="${escapeHTML(value)}"
        placeholder="${escapeHTML(placeholder)}">
    </div>
  `;
}

function selectField(label, name, options, selected = "") {
  return `
    <div class="hq-form-group">
      <label>${escapeHTML(label)}</label>
      <select class="hq-select" name="${escapeHTML(name)}">
        ${options.map(option => `
          <option value="${escapeHTML(option)}"
            ${selected === option ? "selected" : ""}>
            ${escapeHTML(option)}
          </option>
        `).join("")}
      </select>
    </div>
  `;
}

function textareaField(label, name, value = "", placeholder = "") {
  return `
    <div class="hq-form-group">
      <label>${escapeHTML(label)}</label>
      <textarea class="hq-textarea"
        name="${escapeHTML(name)}"
        placeholder="${escapeHTML(placeholder)}">${escapeHTML(value)}</textarea>
    </div>
  `;
}

function getFormData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function findRecord(collection, id) {
  return appData[collection].find(item => item.id === id);
}

/* =========================
   3. PAGE NAVIGATION
   FIXED FOR HTML PAGE IDs
========================= */

function navigateTo(pageId) {

  const targetPage = document.getElementById(pageId);

  if (!targetPage || !targetPage.classList.contains("page")) {
    console.error("Creator HQ page not found:", pageId);
    return;
  }

  $$(".page").forEach(page => {
    page.classList.toggle("active", page.id === pageId);
  });

  $$(".nav-item").forEach(item => {
    item.classList.toggle(
      "active",
      item.dataset.page === pageId
    );
  });

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

  if (pageId === "contentPage") renderContent();
  if (pageId === "dataPage") renderData();
  if (pageId === "goalsPage") renderGoals();
}

function initializeNavigation() {

  $$(".nav-item[data-page]").forEach(item => {

    item.addEventListener("click", event => {

      event.preventDefault();

      navigateTo(item.dataset.page);

    });

  });

}

/* =========================
   4. HOME HQ
========================= */

function renderHomeStats() {

  const stats = appData.stats;

  const targets = {
    views: ["#totalViews", "#dataViews"],
    likes: ["#totalLikes", "#dataLikes"],
    subscribers: ["#totalSubs", "#dataSubs"],
    videos: ["#totalVideos", "#dataVideos"]
  };

  Object.entries(targets).forEach(([key, selectors]) => {

    selectors.forEach(selector => {

      const element = $(selector);

      if (element) {
        element.textContent = formatNumber(stats[key]);
      }

    });

  });

}

function initializeHomeEditor() {

  const monitor = $(".performance-monitor", $("#homePage"));

  if (!monitor || $("#statsEditor")) return;

  const editor = document.createElement("div");

  editor.id = "statsEditor";
  editor.className = "hq-panel";

  editor.innerHTML = `
    <h3>⚙️ UPDATE PERFORMANCE</h3>
    <p class="hq-muted">Enter your latest channel statistics.</p>

    <form id="homeStatsForm">

      <div class="hq-form-grid">
        ${field("Total Views", "views", appData.stats.views, "number")}
        ${field("Total Likes", "likes", appData.stats.likes, "number")}
        ${field("Subscribers", "subscribers", appData.stats.subscribers, "number")}
        ${field("Published Videos", "videos", appData.stats.videos, "number")}
      </div>

      <button class="hq-button full" type="submit">
        SAVE PERFORMANCE
      </button>

    </form>
  `;

  monitor.insertAdjacentElement("afterend", editor);

  $("#homeStatsForm").addEventListener("submit", event => {

    event.preventDefault();

    const values = getFormData(event.currentTarget);

    Object.keys(appData.stats).forEach(key => {
      appData.stats[key] = Math.max(0, number(values[key]));
    });

    if (saveData()) {

      renderHomeStats();

      showMessage("Performance updated!");

    }

  });

}

/* =========================
   5. CONTENT HQ NAVIGATION
========================= */

function initializeContentButtons() {

  const routes = {
    ideasButton: "ideas",
    plannerButton: "production",
    scheduleButton: "schedule",
    publishedButton: "published"
  };

  Object.entries(routes).forEach(([id, route]) => {

    const element = $("#" + id);

    if (element) {

      element.addEventListener("click", () => {
        renderContentWorkspace(route);
      });

    }

  });

}

function renderContent() {

  if ($("#ideaCount")) {
    $("#ideaCount").textContent = appData.ideas.length;
  }

  if ($("#productionCount")) {
    $("#productionCount").textContent = appData.production.length;
  }

  if ($("#publishedCount")) {
    $("#publishedCount").textContent = appData.published.length;
  }

}

function renderContentWorkspace(section) {

  const workspace = $("#contentWorkspace");

  if (!workspace) return;

  if (section === "ideas") renderIdeas(workspace);
  if (section === "production") renderProduction(workspace);
  if (section === "schedule") renderSchedule(workspace);
  if (section === "published") renderPublished(workspace);

  workspace.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

}

/* =========================
   6. IDEAS VAULT
========================= */

function renderIdeas(container) {

  container.innerHTML = `
    <div class="hq-panel">

      <h2>💡 IDEAS VAULT</h2>

      <p class="hq-muted">
        Save your next great car edit ideas.
      </p>

      <form id="ideaForm">

        ${field("Video Title", "title", "", "text", "Example: BMW M4 Night Drive")}

        ${field("Car / Vehicle", "car", "", "text", "BMW M4, Audi R8...")}

        ${field("Edit Style", "style", "", "text", "Beat sync, cinematic...")}

        ${field("Music / Song", "music", "", "text", "Song name")}

        ${textareaField("Notes", "notes", "", "Extra ideas...")}

        ${selectField("Idea Status", "status",
          ["Planned", "In Progress", "Ready"], "Planned")}

        <button class="hq-button full" type="submit">
          SAVE IDEA
        </button>

      </form>

    </div>

    <div class="section-heading">
      <h2>YOUR IDEAS</h2>
      <span class="section-tag">${appData.ideas.length} IDEAS</span>
    </div>

    <div class="hq-form-group">
      <input class="hq-input" id="ideaSearch"
        placeholder="Search your ideas...">
    </div>

    <div id="ideaList"></div>
  `;

  $("#ideaForm").addEventListener("submit", event => {

    event.preventDefault();

    const values = getFormData(event.currentTarget);

    if (!values.title.trim()) {
      return showMessage("Enter a video title first.", "error");
    }

    appData.ideas.push({
      id: uid(),
      ...values,
      createdAt: todayISO()
    });

    if (saveData()) {

      showMessage("Idea saved!");

      renderIdeas(container);
      renderContent();

    }

  });

  $("#ideaSearch").addEventListener("input", event => {
    displayIdeas(event.target.value);
  });

  displayIdeas("");

}

function displayIdeas(search = "") {

  const list = $("#ideaList");

  if (!list) return;

  const query = search.toLowerCase();

  const filtered = appData.ideas.filter(item =>
    [item.title, item.car, item.style, item.music, item.notes]
      .join(" ")
      .toLowerCase()
      .includes(query)
  );

  if (!filtered.length) {

    list.innerHTML = `
      <div class="empty-state">No ideas found.</div>
    `;

    return;
  }

  list.innerHTML = filtered.map(item => `

    <div class="record-card">

      <h3>${escapeHTML(item.title)}</h3>

      <p>🚘 ${escapeHTML(item.car || "No vehicle added")}</p>

      <p>🎬 ${escapeHTML(item.style || "No style added")}</p>

      <p>🎵 ${escapeHTML(item.music || "No music added")}</p>

      <p>${escapeHTML(item.notes || "")}</p>

      <div class="record-meta">
        <span class="record-tag">${escapeHTML(item.status)}</span>
      </div>

      <div class="hq-button-row">

        ${button("EDIT", `edit-idea:${item.id}`)}

        ${button("MOVE TO PRODUCTION", `move-idea:${item.id}`, "success")}

        ${button("DELETE", `delete-idea:${item.id}`, "danger")}

      </div>

    </div>

  `).join("");

}

function editIdea(id) {

  const item = findRecord("ideas", id);

  if (!item) return;

  const container = $("#contentWorkspace");

  container.innerHTML = `

    <div class="hq-panel">

      <h2>EDIT IDEA</h2>

      <form id="editIdeaForm">

        ${field("Video Title", "title", item.title)}

        ${field("Car / Vehicle", "car", item.car)}

        ${field("Edit Style", "style", item.style)}

        ${field("Music / Song", "music", item.music)}

        ${textareaField("Notes", "notes", item.notes)}

        ${selectField("Status", "status",
          ["Planned", "In Progress", "Ready"], item.status)}

        <button class="hq-button full" type="submit">
          UPDATE IDEA
        </button>
        <button class="hq-button secondary full" type="button" data-action="cancel-idea">CANCEL</button>

      </form>

    </div>

  `;

  $("#editIdeaForm").addEventListener("submit", event => {

    event.preventDefault();

    Object.assign(item, getFormData(event.currentTarget));

    if (saveData()) {

      showMessage("Idea updated!");

      renderIdeas(container);
      renderContent();

    }

  });

}

function deleteIdea(id) {

  if (!confirm("Delete this idea permanently?")) return;

  appData.ideas = appData.ideas.filter(item => item.id !== id);

  if (saveData()) {

    renderContentWorkspace("ideas");
    renderContent();

    showMessage("Idea deleted.");

  }

}

function moveIdeaToProduction(id) {

  const item = findRecord("ideas", id);

  if (!item) return;

  if (appData.production.some(record => record.ideaId === id)) {
    return showMessage("This idea is already in production.", "error");
  }

  appData.production.push({

    id: uid(),
    ideaId: item.id,
    title: item.title,
    car: item.car,
    style: item.style,
    music: item.music,
    notes: item.notes,
    productionNotes: "",
    workflow: "Regular",
    status: "Not Started",
    createdAt: todayISO()

  });

  item.status = "In Progress";

  if (saveData()) {

    showMessage("Moved to Production Planner!");

    renderContentWorkspace("ideas");
    renderContent();

  }

}

/* =========================
   7. PRODUCTION PLANNER
========================= */

function renderProduction(container) {

  container.innerHTML = `

    <div class="hq-panel">

      <h2>🎬 PRODUCTION PLANNER</h2>

      <p class="hq-muted">
        Manage your editing projects.
      </p>

      <p class="hq-muted">
        Choose Regular for your normal editing pace or Heavy for edits needing more time.
      </p>

    </div>

    <div id="productionList"></div>

  `;

  displayProduction();

}

function displayProduction() {

  const list = $("#productionList");

  if (!list) return;

  if (!appData.production.length) {

    list.innerHTML = `
      <div class="empty-state">
        No projects yet. Move an idea here from Ideas Vault.
      </div>
    `;

    return;
  }

  list.innerHTML = appData.production.map(item => `

    <div class="record-card">

      <h3>${escapeHTML(item.title)}</h3>

      <p>🚘 ${escapeHTML(item.car || "Vehicle not specified")}</p>

      <p>🎵 ${escapeHTML(item.music || "Music not specified")}</p>

      <div class="record-meta">

        <span class="record-tag">${escapeHTML(item.workflow)}</span>

        <span class="record-tag">${escapeHTML(item.status)}</span>

      </div>

      <div class="hq-button-row">

        ${button("EDIT PROJECT", `edit-production:${item.id}`)}

        ${button("SCHEDULE UPLOAD", `schedule-production:${item.id}`, "success")}

        ${button("DELETE", `delete-production:${item.id}`, "danger")}

      </div>

    </div>

  `).join("");

}

function editProduction(id) {

  const item = findRecord("production", id);

  if (!item) return;

  const container = $("#contentWorkspace");

  container.innerHTML = `

    <div class="hq-panel">

      <h2>UPDATE PRODUCTION</h2>

      <h3>${escapeHTML(item.title)}</h3>

      <form id="productionForm">

        ${selectField("Editing Workflow", "workflow",
          ["Regular", "Heavy"], item.workflow)}

        ${selectField("Progress", "status",
          ["Not Started", "Editing", "Review", "Completed"], item.status)}

        ${textareaField("Production Notes", "productionNotes",
          item.productionNotes, "Editing progress, effects, transitions...")}

        <button class="hq-button full" type="submit">
          SAVE PROGRESS
        </button>
        <button class="hq-button secondary full" type="button" data-action="cancel-production">CANCEL</button>

      </form>

    </div>

  `;

  $("#productionForm").addEventListener("submit", event => {

    event.preventDefault();

    Object.assign(item, getFormData(event.currentTarget));

    if (saveData()) {

      showMessage("Production updated!");

      renderProduction(container);

    }

  });

}

function deleteProduction(id) {

  if (!confirm("Delete this production project?")) return;

  appData.production = appData.production.filter(item => item.id !== id);

  if (saveData()) {

    renderContentWorkspace("production");
    renderContent();

    showMessage("Project deleted.");

  }

}

/* =========================
   8. UPLOAD SCHEDULE
========================= */

function renderSchedule(container) {

  container.innerHTML = `

    <div class="hq-panel">

      <h2>📅 UPLOAD SCHEDULE</h2>

      <p class="hq-muted">Plan your upcoming uploads.</p>

      <form id="scheduleForm">

        ${field("Video Title", "title", "", "text", "Video title")}

        ${field("Upload Date", "date", todayISO(), "date")}

        ${field("Upload Time", "time", "18:00", "time")}

        <button class="hq-button full" type="submit">
          ADD TO SCHEDULE
        </button>

      </form>

    </div>

    <div class="section-heading">
      <h2>UPLOAD PLANS</h2>
    </div>

    <div id="scheduleList"></div>

  `;

  $("#scheduleForm").addEventListener("submit", event => {

    event.preventDefault();

    const values = getFormData(event.currentTarget);

    if (!values.title.trim() || !values.date || !values.time) {
      return showMessage("Complete all schedule details.", "error");
    }

    appData.schedule.push({

      id: uid(),
      ...values,
      status: "Scheduled",
      createdAt: todayISO()

    });

    if (saveData()) {

      showMessage("Upload added to schedule!");

      renderSchedule(container);

    }

  });

  displaySchedule();

}

function displaySchedule() {

  const list = $("#scheduleList");

  if (!list) return;

  const records = [...appData.schedule].sort((a, b) =>
    `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
  );

  if (!records.length) {

    list.innerHTML = `
      <div class="empty-state">No scheduled uploads yet.</div>
    `;

    return;
  }

  list.innerHTML = records.map(item => `

    <div class="record-card">

      <h3>${escapeHTML(item.title)}</h3>

      <p>📅 ${escapeHTML(item.date)}</p>

      <p>🕒 ${escapeHTML(item.time)}</p>

      <div class="record-meta">
        <span class="record-tag">${escapeHTML(item.status)}</span>
      </div>

      <div class="hq-button-row">

        ${item.status === "Scheduled"
          ? button("MARK UPLOADED", `uploaded:${item.id}`, "success")
          : ""}

        ${item.status === "Scheduled"
          ? button("POSTPONE", `postpone:${item.id}`)
          : ""}

        ${item.status === "Scheduled"
          ? button("CANCEL", `cancel-schedule:${item.id}`, "danger")
          : ""}

      </div>

    </div>

  `).join("");

}

function markUploaded(id) {

  const item = findRecord("schedule", id);

  if (!item) return;

  item.status = "Uploaded";

  if (!appData.published.some(record => record.scheduleId === id)) {

    appData.published.push({

      id: uid(),
      scheduleId: id,
      title: item.title,
      link: "",
      date: todayISO(),
      views: 0,
      likes: 0,
      comments: 0

    });

  }

  if (saveData()) {

    showMessage("Marked as uploaded!");

    renderSchedule($("#contentWorkspace"));
    renderContent();

  }

}

function postponeUpload(id) {

  const item = findRecord("schedule", id);

  if (!item) return;

  const newDate = prompt(
    "Enter new upload date (YYYY-MM-DD):",
    item.date
  );

  if (!newDate) return;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate) ||
      Number.isNaN(Date.parse(newDate))) {

    return showMessage("Please enter a valid date.", "error");

  }

  item.date = newDate;

  if (saveData()) {

    showMessage("Upload postponed!");

    renderSchedule($("#contentWorkspace"));

  }

}

function cancelSchedule(id) {

  if (!confirm("Cancel this scheduled upload?")) return;

  const item = findRecord("schedule", id);

  if (!item) return;

  item.status = "Cancelled";

  if (saveData()) {

    renderSchedule($("#contentWorkspace"));

    showMessage("Upload cancelled.");

  }

}

/* =========================
   9. PUBLISHED VIDEOS
========================= */

function renderPublished(container) {

  container.innerHTML = `

    <div class="hq-panel">

      <h2>📊 PUBLISHED VIDEOS</h2>

      <p class="hq-muted">
        Keep track of your uploaded Shorts.
      </p>

      <form id="publishedForm">

        ${field("Video Title", "title", "", "text", "Video title")}

        ${field("YouTube Link", "link", "", "url", "https://youtube.com/shorts/...")}

        ${field("Publish Date", "date", todayISO(), "date")}

        <div class="hq-form-grid">

          ${field("Views", "views", "0", "number")}

          ${field("Likes", "likes", "0", "number")}

          ${field("Comments", "comments", "0", "number")}

        </div>

        <button class="hq-button full" type="submit">
          SAVE PUBLISHED VIDEO
        </button>

      </form>

    </div>

    <div class="hq-form-group">
      <input class="hq-input" id="publishedSearch"
        placeholder="Search videos...">
    </div>

    <div id="publishedList"></div>

  `;

  $("#publishedForm").addEventListener("submit", event => {

    event.preventDefault();

    const values = getFormData(event.currentTarget);

    if (!values.title.trim()) {
      return showMessage("Enter a video title.", "error");
    }

    appData.published.push({

      id: uid(),
      ...values,
      views: number(values.views),
      likes: number(values.likes),
      comments: number(values.comments)

    });

    if (saveData()) {

      showMessage("Published video saved!");

      renderPublished(container);
      renderContent();

    }

  });

  $("#publishedSearch").addEventListener("input", event => {
    displayPublished(event.target.value);
  });

  displayPublished("");

}

function displayPublished(search = "") {

  const list = $("#publishedList");

  if (!list) return;

  const query = search.toLowerCase();

  const filtered = appData.published.filter(item =>
    item.title.toLowerCase().includes(query)
  );

  if (!filtered.length) {

    list.innerHTML = `
      <div class="empty-state">No published videos found.</div>
    `;

    return;
  }

  list.innerHTML = filtered.map(item => `

    <div class="record-card">

      <h3>${escapeHTML(item.title)}</h3>

      <p>📅 ${escapeHTML(item.date || "")}</p>

      <p>👁️ Views: ${formatNumber(item.views)}</p>

      <p>❤️ Likes: ${formatNumber(item.likes)}</p>

      <p>💬 Comments: ${formatNumber(item.comments)}</p>

      ${item.link
        ? `<p><a href="${escapeHTML(item.link)}" target="_blank" rel="noopener noreferrer" style="color:var(--cyan)">OPEN YOUTUBE VIDEO ↗</a></p>`
        : ""}

      <div class="hq-button-row">

        ${button("UPDATE PERFORMANCE", `edit-published:${item.id}`)}

        ${button("DELETE", `delete-published:${item.id}`, "danger")}

      </div>

    </div>

  `).join("");

}

function editPublished(id) {

  const item = findRecord("published", id);

  if (!item) return;

  const container = $("#contentWorkspace");

  container.innerHTML = `

    <div class="hq-panel">

      <h2>UPDATE VIDEO PERFORMANCE</h2>

      <h3>${escapeHTML(item.title)}</h3>

      <form id="editPublishedForm">

        ${field("Views", "views", item.views, "number")}

        ${field("Likes", "likes", item.likes, "number")}

        ${field("Comments", "comments", item.comments, "number")}

        ${field("YouTube Link", "link", item.link, "url")}

        <button class="hq-button full" type="submit">
          SAVE PERFORMANCE
        </button>
        <button class="hq-button secondary full" type="button" data-action="cancel-published">CANCEL</button>

      </form>

    </div>

  `;

  $("#editPublishedForm").addEventListener("submit", event => {

    event.preventDefault();

    const values = getFormData(event.currentTarget);

    item.views = Math.max(0, number(values.views));
    item.likes = Math.max(0, number(values.likes));
    item.comments = Math.max(0, number(values.comments));
    item.link = values.link;

    if (saveData()) {

      showMessage("Video performance updated!");

      renderPublished(container);

    }

  });

}

function deletePublished(id) {

  if (!confirm("Delete this published video record?")) return;

  appData.published = appData.published.filter(item => item.id !== id);

  if (saveData()) {

    renderContentWorkspace("published");
    renderContent();

    showMessage("Video record deleted.");

  }

}

/* =========================
   10. DATA HQ
========================= */

function renderData() {

  renderHomeStats();

  const editor = $("#dataEditor");

  if (editor && !$("#dataStatsForm")) {

    editor.innerHTML = `

      <div class="hq-panel">

        <h2>📊 DATA HQ — PERFORMANCE EDITOR</h2>

        <p class="hq-muted">
          Update your channel figures manually.
        </p>

        <form id="dataStatsForm">

          <div class="hq-form-grid">

            ${field("Total Views", "views", appData.stats.views, "number")}

            ${field("Total Likes", "likes", appData.stats.likes, "number")}

            ${field("Subscribers", "subscribers", appData.stats.subscribers, "number")}

            ${field("Videos", "videos", appData.stats.videos, "number")}

          </div>

          <button class="hq-button full" type="submit">
            SAVE DATA
          </button>

        </form>

      </div>

    `;

    $("#dataStatsForm").addEventListener("submit", event => {

      event.preventDefault();

      const values = getFormData(event.currentTarget);

      Object.keys(appData.stats).forEach(key => {
        appData.stats[key] = Math.max(0, number(values[key]));
      });

      if (saveData()) {

        renderHomeStats();

        renderData();

        showMessage("Data saved!");

      }

    });

  }

  const growth = $("#growthAnalysis");

  if (growth) {

    const totalViews = appData.published.reduce(
      (sum, item) => sum + number(item.views), 0
    );

    const totalLikes = appData.published.reduce(
      (sum, item) => sum + number(item.likes), 0
    );

    const averageViews = appData.published.length
      ? Math.round(totalViews / appData.published.length)
      : 0;

    growth.innerHTML = `

      <div class="hq-panel">

        <h2>📈 GROWTH ANALYSIS</h2>

        <p>Published video records:
          <strong>${appData.published.length}</strong>
        </p>

        <p>Total recorded video views:
          <strong>${formatNumber(totalViews)}</strong>
        </p>

        <p>Total recorded video likes:
          <strong>${formatNumber(totalLikes)}</strong>
        </p>

        <p>Average views per recorded video:
          <strong>${formatNumber(averageViews)}</strong>
        </p>

        <p class="hq-muted">
          These figures are calculated from the videos you have entered.
          They are not live YouTube Analytics data.
        </p>

      </div>

    `;

  }

  const reports = $("#reportCenter");

  if (reports) {

    reports.innerHTML = `

      <div class="hq-panel">

        <h2>📋 REPORT CENTER</h2>

        <p class="hq-muted">
          Your current manual performance snapshot.
        </p>

        <p>Views: <strong>${formatNumber(appData.stats.views)}</strong></p>

        <p>Likes: <strong>${formatNumber(appData.stats.likes)}</strong></p>

        <p>Subscribers: <strong>${formatNumber(appData.stats.subscribers)}</strong></p>

        <p>Published videos: <strong>${formatNumber(appData.stats.videos)}</strong></p>

        <p>Ideas saved: <strong>${appData.ideas.length}</strong></p>

        <p>Projects in production: <strong>${appData.production.length}</strong></p>

        <p>Challenge check-ins: <strong>${Object.keys(appData.checkins).length}</strong></p>

      </div>

    `;

  }

}

/* =========================
   11. GOALS HQ
========================= */

const stages = [

  {
    name: "Newborn",
    start: 1,
    end: 15,
    views: "5K–10K",
    subscribers: "+5",
    icon: "🌱"
  },

  {
    name: "Keep Pushing",
    start: 16,
    end: 30,
    views: "50K+",
    subscribers: "+50",
    icon: "💪"
  },

  {
    name: "Beginning of a New Era",
    start: 31,
    end: 50,
    views: "200K",
    subscribers: "+250",
    icon: "🌅"
  },

  {
    name: "New Era",
    start: 51,
    end: 80,
    views: "500K",
    subscribers: "+500",
    icon: "⚡"
  },

  {
    name: "Last Dance",
    start: 81,
    end: 100,
    views: "1M",
    subscribers: "+1,000",
    icon: "👑"
  }

];

function currentStage() {

  return stages.find(stage =>
    appData.challengeDay >= stage.start &&
    appData.challengeDay <= stage.end
  ) || stages[4];

}

function renderGoals() {

  const overview = $("#challengeOverview");

  if (overview) {

    const stage = currentStage();

    overview.innerHTML = `

      <h2>🏁 100 DAY CHALLENGE</h2>

      <p class="hq-muted">YOUR CREATOR JOURNEY</p>

      <div id="challengeDay">
        DAY ${appData.challengeDay} / 100
      </div>

      <h3>${stage.icon} ${stage.name}</h3>

      <p class="hq-muted">
        Stage target: ${stage.views} views · ${stage.subscribers} subscribers
      </p>

      <div class="goal-progress">

        <div class="goal-progress-fill"
          style="width:${appData.challengeDay}%">
        </div>

      </div>

      <p id="challengeProgressText">
        ${appData.challengeDay}% of the challenge
      </p>

    `;

  }

  stages.forEach((stage, index) => {

    const element = $("#stage" + (index + 1));

    if (!element) return;

    element.classList.toggle(
      "active",
      appData.challengeDay >= stage.start &&
      appData.challengeDay <= stage.end
    );

    element.classList.toggle(
      "completed",
      appData.challengeDay > stage.end
    );

  });

  renderCheckins();
  renderSkills();
  renderAchievements();

}

/* =========================
   12. DAILY CHECK-IN
========================= */

function renderCheckins() {

  const container = $("#dailyCheckIn");

  if (!container) return;

  const days = Object.keys(appData.checkins)
    .map(Number)
    .sort((a, b) => a - b);

  const uploadCount = days.filter(day =>
    appData.checkins[day].type === "Upload"
  ).length;

  const restCount = days.filter(day =>
    appData.checkins[day].type === "Rest"
  ).length;

  const editingCount = days.filter(day =>
    appData.checkins[day].type === "Editing"
  ).length;

  const learningCount = days.filter(day =>
    appData.checkins[day].type === "Learning"
  ).length;

  const missedCount = days.filter(day =>
    appData.checkins[day].type === "Missed"
  ).length;

  container.innerHTML = `

    <div class="hq-panel">

      <h2>📅 DAILY ATTENDANCE</h2>

      <p class="hq-muted">
        Every day has a purpose. Rest days count too.
      </p>

      <div class="hq-form-grid">

        <div class="record-card">✅ Check-ins<br><strong>${days.length}</strong></div>

        <div class="record-card">📤 Uploads<br><strong>${uploadCount}</strong></div>

        <div class="record-card">😌 Rest days<br><strong>${restCount}</strong></div>

        <div class="record-card">🎬 Editing<br><strong>${editingCount}</strong></div>

        <div class="record-card">📚 Learning<br><strong>${learningCount}</strong></div>

        <div class="record-card">❌ Missed<br><strong>${missedCount}</strong></div>

      </div>

      <form id="checkinForm">

        ${selectField("Challenge Day", "day",
          Array.from({ length: 100 }, (_, i) => String(i + 1)),
          String(appData.challengeDay))}

        ${selectField("Today's Activity", "type",
          ["Upload", "Rest", "Editing", "Learning", "Other", "Missed"],
          "Upload")}

        ${textareaField("Notes", "notes", "", "What did you do today?")}

        <button class="hq-button full" type="submit">
          SAVE DAILY CHECK-IN
        </button>

      </form>

      <h3 style="margin-top:22px">100-DAY CALENDAR</h3>

      <div class="checkin-calendar" id="checkinCalendar"></div>

      <h3>PAST CHECK-INS</h3>

      <div id="pastCheckins"></div>

    </div>

  `;

  $("#checkinForm").addEventListener("submit", event => {

    event.preventDefault();

    const values = getFormData(event.currentTarget);

    const day = number(values.day);

    if (day < 1 || day > 100) {
      return showMessage("Choose a valid challenge day.", "error");
    }

    appData.checkins[day] = {
      type: values.type,
      notes: values.notes,
      date: todayISO()
    };

    if (saveData()) {

      showMessage(`Day ${day} check-in saved!`);

      renderCheckins();
      renderAchievements();

    }

  });

  const calendar = $("#checkinCalendar");

  calendar.innerHTML = Array.from({ length: 100 }, (_, index) => {

    const day = index + 1;
    const entry = appData.checkins[day];

    let className = "";

    if (entry && entry.type === "Missed") {
      className = "missed";
    } else if (entry) {
      className = "done";
    }

    if (day === appData.challengeDay) {
      className += " selected";
    }

    return `

      <button type="button"
        class="calendar-day ${className}"
        data-checkin-day="${day}"
        title="Day ${day}${entry ? ": " + escapeHTML(entry.type) : ""}">

        ${day}

      </button>

    `;

  }).join("");

  const past = $("#pastCheckins");

  past.innerHTML = daysDescending().map(day => {

    const item = appData.checkins[day];

    return `

      <div class="record-card">

        <h3>Day ${day} — ${escapeHTML(item.type)}</h3>

        <p>${escapeHTML(item.date || "")}</p>

        <p>${escapeHTML(item.notes || "No notes")}</p>

        ${button("EDIT", `edit-checkin:${day}`)}

      </div>

    `;

  }).join("") || `<div class="empty-state">No check-ins yet.</div>`;

}

function daysDescending() {

  return Object.keys(appData.checkins)
    .map(Number)
    .sort((a, b) => b - a);

}

function editCheckin(day) {

  const item = appData.checkins[day];

  if (!item) return;

  const container = $("#dailyCheckIn");

  container.innerHTML = `

    <div class="hq-panel">

      <h2>EDIT DAY ${day}</h2>

      <form id="editCheckinForm">

        ${selectField("Activity", "type",
          ["Upload", "Rest", "Editing", "Learning", "Other", "Missed"],
          item.type)}

        ${textareaField("Notes", "notes", item.notes)}

        <button class="hq-button full" type="submit">
          UPDATE CHECK-IN
        </button>

        ${button("DELETE CHECK-IN", `delete-checkin:${day}`, "danger")}
        <button class="hq-button secondary full" type="button" data-action="cancel-checkin">CANCEL</button>

      </form>

    </div>

  `;

  $("#editCheckinForm").addEventListener("submit", event => {

    event.preventDefault();

    Object.assign(item, getFormData(event.currentTarget));

    if (saveData()) {

      renderGoals();

      showMessage("Check-in updated!");

    }

  });

}

function deleteCheckin(day) {

  if (!confirm(`Delete the check-in for Day ${day}?`)) return;

  delete appData.checkins[day];

  if (saveData()) {

    renderGoals();

    showMessage("Check-in deleted.");

  }

}

/* =========================
   13. SKILL DEVELOPMENT
========================= */

function renderSkills() {

  const container = $("#skillDevelopment");

  if (!container) return;

  container.innerHTML = `

    <div class="hq-panel">

      <h2>🎯 SKILL DEVELOPMENT</h2>

      <p class="hq-muted">
        Build your editing skills step by step.
      </p>

      <form id="skillForm">

        ${field("Skill / Milestone", "name", "", "text", "Example: Smooth beat sync")}

        ${selectField("Progress", "status",
          ["Not Started", "Learning", "Practicing", "Mastered"],
          "Not Started")}

        <button class="hq-button full" type="submit">
          ADD SKILL
        </button>

      </form>

      <div id="skillList"></div>

    </div>

  `;

  $("#skillForm").addEventListener("submit", event => {

    event.preventDefault();

    const values = getFormData(event.currentTarget);

    if (!values.name.trim()) {
      return showMessage("Enter a skill name.", "error");
    }

    appData.skills.push({
      id: uid(),
      ...values
    });

    if (saveData()) {

      renderSkills();

      showMessage("Skill added!");

    }

  });

  const list = $("#skillList");

  list.innerHTML = appData.skills.map(item => `

    <div class="record-card">

      <h3>${escapeHTML(item.name)}</h3>

      <p>Status: ${escapeHTML(item.status)}</p>

      ${button("UPDATE", `edit-skill:${item.id}`)}

      ${button("DELETE", `delete-skill:${item.id}`, "danger")}

    </div>

  `).join("") || `<div class="empty-state">Add your first editing skill.</div>`;

}

function editSkill(id) {

  const item = findRecord("skills", id);

  if (!item) return;

  const status = prompt(
    "Choose: Not Started, Learning, Practicing, Mastered",
    item.status
  );

  if (!status) return;

  const allowed = [
    "Not Started",
    "Learning",
    "Practicing",
    "Mastered"
  ];

  if (!allowed.includes(status)) {
    return showMessage("Invalid skill status.", "error");
  }

  item.status = status;

  if (saveData()) {

    renderSkills();

    showMessage("Skill updated!");

  }

}

function deleteSkill(id) {

  if (!confirm("Delete this skill?")) return;

  appData.skills = appData.skills.filter(item => item.id !== id);

  if (saveData()) renderSkills();

}

/* =========================
   14. ACHIEVEMENTS
========================= */

function renderAchievements() {

  const container = $("#achievementCenter");

  if (!container) return;

  const checkins = Object.keys(appData.checkins).length;

  const uploads = Object.values(appData.checkins)
    .filter(item => item.type === "Upload").length;

  const achievements = [

    {
      name: "First Step",
      description: "Complete your first check-in.",
      unlocked: checkins >= 1
    },

    {
      name: "Consistency Begins",
      description: "Complete 7 check-ins.",
      unlocked: checkins >= 7
    },

    {
      name: "Creator in Motion",
      description: "Complete 15 check-ins.",
      unlocked: checkins >= 15
    },

    {
      name: "Upload Warrior",
      description: "Record 10 upload days.",
      unlocked: uploads >= 10
    },

    {
      name: "Halfway Hero",
      description: "Reach Day 50 of the challenge.",
      unlocked: appData.challengeDay >= 50
    },

    {
      name: "Last Dance",
      description: "Reach Day 100.",
      unlocked: appData.challengeDay >= 100
    }

  ];

  container.innerHTML = `

    <div class="hq-panel">

      <h2>🏆 ACHIEVEMENT CENTER</h2>

      ${achievements.map(item => `

        <div class="record-card">

          <h3>${item.unlocked ? "🏆" : "🔒"} ${item.name}</h3>

          <p>${item.description}</p>

          <span class="record-tag">
            ${item.unlocked ? "UNLOCKED" : "LOCKED"}
          </span>

        </div>

      `).join("")}

    </div>

  `;

}

/* =========================
   15. AI COMMAND CENTER
========================= */

function initializeAI() {

  const panel = $("#aiCommandPanel");
  const openButton = $("#openAI");
  const closeButton = $("#closeAI");

  if (openButton && panel) {

    openButton.addEventListener("click", () => {

      panel.hidden = false;
      panel.style.display = "flex";

    });

  }

  if (closeButton && panel) {

    closeButton.addEventListener("click", () => {

      panel.hidden = true;

    });

  }

  $$(".ai-mode").forEach(mode => {

    mode.addEventListener("click", () => {

      appData.aiMode = mode.dataset.mode || "assistant";

      $$(".ai-mode").forEach(item =>
        item.classList.toggle("active", item === mode)
      );

      saveData();

      showMessage(`AI mode: ${appData.aiMode}`);

    });

  });

  const sendButton = $("#aiSendButton");
  const input = $("#aiInput");

  if (sendButton && input) {

    sendButton.addEventListener("click", sendAIMessage);

    input.addEventListener("keydown", event => {

      if (event.key === "Enter") sendAIMessage();

    });

  }

  $$(".ai-mode").forEach(mode => {

    mode.classList.toggle(
      "active",
      mode.dataset.mode === appData.aiMode
    );

  });

}

function addAIMessage(message, sender = "assistant") {

  const area = $("#aiChatArea");

  if (!area) return;

  const bubble = document.createElement("div");

  bubble.className = `ai-message ${sender}`;
  bubble.textContent = message;

  area.appendChild(bubble);

  area.scrollTop = area.scrollHeight;

}

function sendAIMessage() {

  const input = $("#aiInput");

  if (!input) return;

  const message = input.value.trim();

  if (!message) return;

  addAIMessage(message, "user");

  input.value = "";

  const reply = getLocalAIResponse(message);

  setTimeout(() => {

    addAIMessage(reply, "assistant");

  }, 350);

}

function getLocalAIResponse(message) {

  const text = message.toLowerCase();

  if (text.includes("idea")) {

    return `You currently have ${appData.ideas.length} ideas saved. Try creating a car edit around a vehicle, music track and editing style you enjoy.`;

  }

  if (text.includes("production") || text.includes("editing")) {

    return `You have ${appData.production.length} projects in production. Remember to use the Heavy workflow when an edit needs extra time for effects and quality checks.`;

  }

  if (text.includes("schedule") || text.includes("upload")) {

    const upcoming = appData.schedule.filter(
      item => item.status === "Scheduled"
    ).length;

    return `You currently have ${upcoming} scheduled uploads. Check your Upload Schedule to manage their dates and times.`;

  }

  if (text.includes("views") ||
      text.includes("subscriber") ||
      text.includes("performance")) {

    return `Your recorded channel performance is ${formatNumber(appData.stats.views)} views and ${formatNumber(appData.stats.subscribers)} subscribers. These are your manually entered figures.`;

  }

  if (text.includes("challenge") || text.includes("day")) {

    return `You are currently on Day ${appData.challengeDay} of your 100-day challenge. Your current stage is ${currentStage().name}.`;

  }

  if (text.includes("hello") || text.includes("hi")) {

    return "Welcome back to NFSpeed Creator HQ! What are we working on today?";

  }

  return "I'm the local Creator HQ assistant demo. I can currently read basic information stored in your dashboard. Gemini AI integration will require a secure backend in a future upgrade.";

}

/* =========================
   16. GLOBAL BUTTON ACTIONS
========================= */

document.addEventListener("click", event => {

  const target = event.target.closest("[data-action]");

  if (!target) return;

  const action = target.dataset.action;
  const [command, id] = action.split(":");

  switch (command) {

    case "edit-idea":
      editIdea(id);
      break;

    case "cancel-idea":
      renderContentWorkspace("ideas");
      break;
    case "cancel-production":
      renderContentWorkspace("production");
      break;
    case "cancel-published":
      renderContentWorkspace("published");
      break;
    case "cancel-checkin":
      renderGoals();
      break;

    case "move-idea":
      moveIdeaToProduction(id);
      break;

    case "delete-idea":
      deleteIdea(id);
      break;

    case "edit-production":
      editProduction(id);
      break;

    case "schedule-production": {

      const item = findRecord("production", id);

      if (!item) break;

      renderContentWorkspace("schedule");

      const titleInput = $("#scheduleForm [name='title']");

      if (titleInput) {
        titleInput.value = item.title;
      }

      break;

    }

    case "delete-production":
      deleteProduction(id);
      break;

    case "uploaded":
      markUploaded(id);
      break;

    case "postpone":
      postponeUpload(id);
      break;

    case "cancel-schedule":
      cancelSchedule(id);
      break;

    case "edit-published":
      editPublished(id);
      break;

    case "delete-published":
      deletePublished(id);
      break;

    case "edit-checkin":
      editCheckin(number(id));
      break;

    case "delete-checkin":
      deleteCheckin(number(id));
      break;

    case "edit-skill":
      editSkill(id);
      break;

    case "delete-skill":
      deleteSkill(id);
      break;

  }

});

document.addEventListener("click", event => {

  const dayButton = event.target.closest("[data-checkin-day]");

  if (!dayButton) return;

  const day = number(dayButton.dataset.checkinDay);

  const form = $("#checkinForm");

  if (form) {

    form.elements.day.value = String(day);

    form.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });

  }

});


/* =========================
   COCKPIT APPEARANCE CONTROLS
========================= */
function initializeCockpitControls() {
  const themeButtons = $(".cockpit-theme-button");
  const gridToggle = $("#cockpitGridToggle");
  let settings = { theme: "blue", grid: true };

  try {
    settings = { ...settings, ...JSON.parse(localStorage.getItem("nfspeed_cockpit_settings") || "{}") };
  } catch (error) {
    console.warn("Cockpit settings could not be loaded:", error);
  }

  function applyCockpitSettings() {
    document.body.dataset.cockpitTheme = settings.theme;
    document.body.classList.toggle("cockpit-clean", !settings.grid);
    themeButtons.forEach(button => {
      const active = button.dataset.cockpitTheme === settings.theme;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    if (gridToggle) gridToggle.checked = settings.grid;
    try {
      localStorage.setItem("nfspeed_cockpit_settings", JSON.stringify(settings));
    } catch (error) {
      console.warn("Cockpit settings could not be saved:", error);
    }
  }

  themeButtons.forEach(button => {
    button.addEventListener("click", () => {
      settings.theme = button.dataset.cockpitTheme;
      applyCockpitSettings();
    });
  });

  if (gridToggle) {
    gridToggle.addEventListener("change", () => {
      settings.grid = gridToggle.checked;
      applyCockpitSettings();
    });
  }

  applyCockpitSettings();
}

/* =========================
   17. STARTUP
========================= */

function initializeCreatorHQ() {

  initializeNavigation();

  initializeHomeEditor();

  initializeContentButtons();

  initializeAI();

  initializeCockpitControls();

  renderHomeStats();

  renderContent();

  renderGoals();

  const firstPage = $(".page.active");

  if (!firstPage) {

    navigateTo("homePage");

  }

  console.log("NFSpeed Creator HQ initialized successfully.");

}

if (document.readyState === "loading") {

  document.addEventListener(
    "DOMContentLoaded",
    initializeCreatorHQ
  );

} else {

  initializeCreatorHQ();

}
