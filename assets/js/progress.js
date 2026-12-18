document.addEventListener("DOMContentLoaded", function () {
  const storageKey = "abdulCVSkillProgress";
  const statusData = [
    { status: "Planned", className: "planned", icon: "calendar3" },
    { status: "In Progress", className: "in-progress", icon: "arrow-repeat" },
    { status: "Completed", className: "completed", icon: "check2-circle" }
  ];

  const initialSkills = [
    { id: "javascript", name: "JavaScript Fundamentals", status: "Planned", xp: 50, icon: "braces" },
    { id: "responsive", name: "Responsive Design", status: "Planned", xp: 40, icon: "phone" },
    { id: "html", name: "HTML Structure", status: "In Progress", xp: 30, icon: "code-square" },
    { id: "css", name: "CSS Layout", status: "In Progress", xp: 45, icon: "palette" },
    { id: "ai", name: "AI Fundamentals", status: "In Progress", xp: 55, icon: "robot" },
    { id: "cpp", name: "C++ Programming", status: "Completed", xp: 60, icon: "code" },
    { id: "matlab", name: "MATLAB Analysis", status: "Completed", xp: 25, icon: "bar-chart" },
    { id: "git", name: "Git Version Control", status: "Completed", xp: 20, icon: "git" }
  ];

  let skills = loadSkills();

  function loadSkills() {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return initialSkills.map(function (skill) { return { ...skill }; });

    try {
      const savedStatuses = JSON.parse(saved);
      if (!Array.isArray(savedStatuses)) return initialSkills.map(function (skill) { return { ...skill }; });

      return initialSkills.map(function (skill) {
        const savedSkill = savedStatuses.find(function (item) { return item.id === skill.id; });
        const validStatus = statusData.some(function (status) { return status.status === savedSkill?.status; });
        return {
          ...skill,
          status: validStatus ? savedSkill.status : skill.status
        };
      });
    } catch (error) {
      return initialSkills.map(function (skill) { return { ...skill }; });
    }
  }

  function saveSkills() {
    const savedStatuses = skills.map(function (skill) {
      return { id: skill.id, status: skill.status };
    });
    localStorage.setItem(storageKey, JSON.stringify(savedStatuses));
  }

  function calculateProgress() {
    const completedXP = skills
      .filter(function (skill) { return skill.status === "Completed"; })
      .reduce(function (sum, skill) { return sum + skill.xp; }, 0);

    let level;
    let rank;
    let progressStart;
    let progressEnd;

    if (completedXP >= 300) {
      level = 4;
      rank = "Professional";
      progressStart = 300;
      progressEnd = 300;
    } else if (completedXP >= 150) {
      level = 3;
      rank = "Specialist";
      progressStart = 150;
      progressEnd = 300;
    } else if (completedXP >= 50) {
      level = 2;
      rank = "Trainee";
      progressStart = 50;
      progressEnd = 150;
    } else {
      level = 1;
      rank = "Beginner";
      progressStart = 0;
      progressEnd = 50;
    }

    const completedCount = skills.filter(function (skill) {
      return skill.status === "Completed";
    }).length;

    const completionRate = Math.round((completedCount / skills.length) * 100);
    const progressPercent = level === 4
      ? 100
      : Math.max(0, Math.min(100, ((completedXP - progressStart) / (progressEnd - progressStart)) * 100));

    updateProgressInformation(completedXP, level, rank, progressPercent, completionRate, completedCount);
  }

  function updateProgressInformation(totalXP, level, rank, progressPercent, completionRate, completedCount) {
    document.getElementById("total-xp").textContent = totalXP + " XP";
    document.getElementById("current-level").textContent = "Level " + level;
    document.getElementById("current-rank").textContent = rank;
    document.getElementById("level-progress-label").textContent = rank + " Level Progress";

    let progressText;
    if (level === 4) {
      progressText = totalXP + " XP / Level 4";
    } else {
      const nextThreshold = level === 1 ? 50 : level === 2 ? 150 : 300;
      progressText = totalXP + " / " + nextThreshold + " XP";
    }

    document.getElementById("level-progress-text").textContent = progressText;
    const progressFill = document.getElementById("xp-progress-fill");
    progressFill.style.width = progressPercent + "%";

    const progressTrack = progressFill.parentElement;
    progressTrack.setAttribute("aria-valuenow", Math.round(progressPercent));
    progressTrack.setAttribute("aria-valuemax", "100");

    document.getElementById("total-skills").textContent = skills.length;
    document.getElementById("completed-skills").textContent = completedCount;
    document.getElementById("completion-rate").textContent = completionRate + "%";
  }

  function changeSkillStatus(skillId, newStatus) {
    const skill = skills.find(function (item) { return item.id === skillId; });
    if (!skill) return;

    skill.status = newStatus;
    saveSkills();
    renderSkillKanban();
    calculateProgress();
  }

  function renderSkillKanban() {
    const kanban = document.getElementById("skill-kanban");
    kanban.innerHTML = "";

    statusData.forEach(function (status) {
      const columnSkills = skills.filter(function (skill) {
        return skill.status === status.status;
      });

      const column = document.createElement("section");
      column.className = "kanban-column " + status.className;

      const header = document.createElement("header");
      header.innerHTML =
        '<span><i class="bi bi-' + status.icon + '"></i> ' + status.status + "</span>" +
        "<b>" + columnSkills.length + (columnSkills.length === 1 ? " skill" : " skills") + "</b>";
      column.appendChild(header);

      columnSkills.forEach(function (skill) {
        const card = document.createElement("article");
        card.className = "skill-card";

        const title = document.createElement("div");
        title.className = "skill-card-title";
        title.innerHTML = '<i class="bi bi-' + skill.icon + '"></i><strong></strong>';
        title.querySelector("strong").textContent = skill.name;
        card.appendChild(title);

        const meta = document.createElement("div");
        meta.className = "skill-card-meta";
        meta.innerHTML = "<span>" + skill.status + "</span><b>" + skill.xp + " XP</b>";
        card.appendChild(meta);

        const select = document.createElement("select");
        select.className = "skill-status-select";
        select.setAttribute("aria-label", "Change status for " + skill.name);

        statusData.forEach(function (optionStatus) {
          const option = document.createElement("option");
          option.value = optionStatus.status;
          option.textContent = optionStatus.status;
          option.selected = optionStatus.status === skill.status;
          select.appendChild(option);
        });

        select.addEventListener("change", function (event) {
          changeSkillStatus(skill.id, event.target.value);
        });

        card.appendChild(select);
        column.appendChild(card);
      });

      kanban.appendChild(column);
    });
  }

  renderSkillKanban();
  calculateProgress();
});
