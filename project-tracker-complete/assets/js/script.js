const currentTimeEl = $("#current-time");
const projectFormEl = $("#project-form");
const projectNameEl = $("#project-name");
const projectTypeEl = $("#project-type");
const projectDueDateEl = $("#project-due-date");
const projectTableBodyEl = $("#project-table-body");
const projectModalEl = document.getElementById("projectModal");

let projectModalInstance = null;

function getStoredProjects() {
  const storedProjects = localStorage.getItem("projects");
  return storedProjects ? JSON.parse(storedProjects) : [];
}

function saveProjects(projects) {
  localStorage.setItem("projects", JSON.stringify(projects));
}

function updateDateTime() {
  const now = dayjs().format("MMM D, YYYY [at] hh:mm:ss a");
  currentTimeEl.text(now);
}

function getRowClass(dueDate) {
  const today = dayjs().startOf("day");
  const due = dayjs(dueDate).startOf("day");

  if (due.isBefore(today)) {
    return "table-danger";
  }

  if (due.isSame(today)) {
    return "table-warning";
  }

  return "";
}

function getStatusText(dueDate) {
  const today = dayjs().startOf("day");
  const due = dayjs(dueDate).startOf("day");

  if (due.isBefore(today)) {
    return "Past Due";
  }

  if (due.isSame(today)) {
    return "Due Today";
  }

  return "Upcoming";
}

function printProjects() {
  const projects = getStoredProjects();
  projectTableBodyEl.empty();

  if (!projects.length) {
    projectTableBodyEl.append(`
      <tr>
        <td colspan="5" class="text-center text-secondary py-4">
          No projects yet. Click <strong>Add Project</strong> to get started.
        </td>
      </tr>
    `);
    return;
  }

  projects.forEach((project) => {
    const rowClass = getRowClass(project.dueDate);
    const statusText = getStatusText(project.dueDate);

    const rowEl = $(`
      <tr class="${rowClass}">
        <td>${project.name}</td>
        <td>${project.type}</td>
        <td>${dayjs(project.dueDate).format("MMM D, YYYY")}</td>
        <td>${statusText}</td>
        <td>
          <button class="btn btn-sm btn-outline-danger delete-project-btn" data-project-id="${project.id}">
            Delete
          </button>
        </td>
      </tr>
    `);

    projectTableBodyEl.append(rowEl);
  });
}

function handleAddProject(event) {
  event.preventDefault();

  const newProject = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name: projectNameEl.val().trim(),
    type: projectTypeEl.val(),
    dueDate: projectDueDateEl.val()
  };

  if (!newProject.name || !newProject.type || !newProject.dueDate) {
    return;
  }

  const projects = getStoredProjects();
  projects.push(newProject);
  saveProjects(projects);

  projectFormEl[0].reset();
  printProjects();

  if (projectModalInstance) {
    projectModalInstance.hide();
  }
}

function handleDeleteProject(event) {
  const button = $(event.target).closest(".delete-project-btn");
  if (!button.length) return;

  const projectId = button.data("project-id");
  const projects = getStoredProjects().filter((project) => project.id !== projectId);
  saveProjects(projects);
  printProjects();
}

$(document).ready(function () {
  projectModalInstance = bootstrap.Modal.getOrCreateInstance(projectModalEl);

  updateDateTime();
  setInterval(updateDateTime, 1000);

  printProjects();

  projectFormEl.on("submit", handleAddProject);
  projectTableBodyEl.on("click", ".delete-project-btn", handleDeleteProject);
});
