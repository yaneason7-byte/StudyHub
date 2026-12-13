
// ==========================================
// STUDYHUB - MAIN SCRIPT
// ==========================================


// ==========================================
// DISPLAY TODAY'S DATE
// ==========================================

const today = document.getElementById("today");

if (today) {
    today.textContent = new Date().toLocaleDateString("en-CA", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}


// ==========================================
// ASSIGNMENT TRACKER
// ==========================================

const form = document.getElementById("assignment-form");
const input = document.getElementById("assignment-input");
const subjectInput = document.getElementById("assignment-subject");
const dateInput = document.getElementById("assignment-date");
const list = document.getElementById("assignment-list");

let assignments = JSON.parse(localStorage.getItem("assignments")) || [];

function updateAssignments() {
    assignments.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
    });

    localStorage.setItem("assignments", JSON.stringify(assignments));

    if (!list) return;

    list.innerHTML = "";

    if (assignments.length === 0) {
        list.innerHTML =
            '<li class="empty-message">No assignments yet. Add your first one!</li>';
    }

    assignments.forEach((assignment, index) => {
        const item = document.createElement("li");

        if (assignment.done) {
            item.classList.add("assignment-done");
        }

        const details = document.createElement("div");
        details.className = "assignment-details";

        const name = document.createElement("span");
        name.className = "assignment-name";
        name.textContent = assignment.name;

        const subject = document.createElement("small");
        subject.textContent = assignment.subject || "No subject";

        const dueDate = document.createElement("small");

        dueDate.textContent = assignment.dueDate
            ? "Due: " + new Date(assignment.dueDate + "T00:00:00")
                .toLocaleDateString("en-CA", {
                    month: "short",
                    day: "numeric",
                    year: "numeric"
                })
            : "No due date";

        details.append(name, subject, dueDate);

        const actions = document.createElement("div");
        actions.className = "assignment-actions";

        const completeButton = document.createElement("button");
        completeButton.className = "small-button";
        completeButton.textContent = assignment.done ? "Undo" : "Done";

        completeButton.addEventListener("click", () => {
            assignments[index].done = !assignments[index].done;
            updateAssignments();
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "small-button delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            assignments.splice(index, 1);
            updateAssignments();
        });

        actions.append(completeButton, deleteButton);
        item.append(details, actions);
        list.appendChild(item);
    });

    const total = document.getElementById("total-count");
    const completed = document.getElementById("completed-count");

    if (total) total.textContent = assignments.length;
    if (completed) {
        completed.textContent = assignments.filter(a => a.done).length;
    }
}

if (form) {
    form.addEventListener("submit", event => {
        event.preventDefault();

        const name = input.value.trim();
        const subject = subjectInput.value;
        const dueDate = dateInput.value;

        if (!name || !subject) return;

        assignments.push({
            name,
            subject,
            dueDate,
            done: false
        });

        input.value = "";
        subjectInput.value = "";
        dateInput.value = "";

        updateAssignments();
    });
}


// ==========================================
// ASSESSMENT CALENDAR
// ==========================================

const assessmentForm = document.getElementById("assessment-form");
const assessmentInput = document.getElementById("assessment-input");
const assessmentSubject = document.getElementById("assessment-subject");
const assessmentType = document.getElementById("assessment-type");
const assessmentDate = document.getElementById("assessment-date");
const assessmentList = document.getElementById("assessment-list");

const calendarGrid = document.getElementById("calendar-grid");
const calendarMonth = document.getElementById("calendar-month");

const previousMonthButton = document.getElementById("previous-month");
const nextMonthButton = document.getElementById("next-month");

let assessments = JSON.parse(localStorage.getItem("assessments")) || [];

let displayedMonth = new Date();
displayedMonth.setDate(1);

function saveAssessments() {
    localStorage.setItem("assessments", JSON.stringify(assessments));
}

function formatDate(dateString) {
    return new Date(dateString + "T00:00:00").toLocaleDateString(
        "en-CA",
        {
            month: "short",
            day: "numeric",
            year: "numeric"
        }
    );
}

function getDaysRemaining(dateString) {
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);

    const targetDate = new Date(dateString + "T00:00:00");

    return Math.round(
        (targetDate - todayDate) / (1000 * 60 * 60 * 24)
    );
}

if (assessmentForm) {
    assessmentForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = assessmentInput.value.trim();
        const subject = assessmentSubject.value;
        const type = assessmentType.value;
        const date = assessmentDate.value;

        if (!name || !subject || !type || !date) return;

        assessments.push({
            id: Date.now(),
            name,
            subject,
            type,
            date
        });

        assessmentInput.value = "";
        assessmentSubject.value = "";
        assessmentType.value = "";
        assessmentDate.value = "";

        saveAssessments();
        updateCalendar();
    });
}

function updateCalendar() {
    if (!calendarGrid || !calendarMonth) return;

    const year = displayedMonth.getFullYear();
    const month = displayedMonth.getMonth();

    calendarMonth.textContent = displayedMonth.toLocaleDateString(
        "en-CA",
        {
            month: "long",
            year: "numeric"
        }
    );

    calendarGrid.innerHTML = "";

    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    weekdays.forEach(day => {
        const heading = document.createElement("div");
        heading.className = "calendar-weekday";
        heading.textContent = day;
        calendarGrid.appendChild(heading);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        empty.className = "calendar-day empty-day";
        calendarGrid.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const cell = document.createElement("div");
        cell.className = "calendar-day";

        const dayNumber = document.createElement("span");
        dayNumber.textContent = day;

        const dateString =
            year + "-" +
            String(month + 1).padStart(2, "0") + "-" +
            String(day).padStart(2, "0");

        const dateAssessments = assessments.filter(
            assessment => assessment.date === dateString
        );

        if (dateAssessments.length > 0) {
            cell.classList.add("has-assessment");

            const marker = document.createElement("small");
            marker.textContent = dateAssessments.length + " event(s)";
            cell.append(dayNumber, marker);
        } else {
            cell.appendChild(dayNumber);
        }

        const currentDate = new Date();

        if (
            day === currentDate.getDate() &&
            month === currentDate.getMonth() &&
            year === currentDate.getFullYear()
        ) {
            cell.classList.add("today-highlight");
        }

        calendarGrid.appendChild(cell);
    }

    updateAssessmentList();
}

function updateAssessmentList() {
    if (!assessmentList) return;

    assessmentList.innerHTML = "";

    const sortedAssessments = [...assessments].sort(
        (a, b) => a.date.localeCompare(b.date)
    );

    if (sortedAssessments.length === 0) {
        assessmentList.innerHTML =
            '<li class="empty-message">No assessments yet. Add your first one!</li>';
        return;
    }

    sortedAssessments.forEach(assessment => {
        const item = document.createElement("li");
        item.className = "assessment-item";

        const details = document.createElement("div");
        details.className = "assessment-details";

        const name = document.createElement("strong");
        name.textContent = assessment.name;

        const information = document.createElement("small");
        information.textContent =
            assessment.subject + " · " +
            assessment.type + " · " +
            formatDate(assessment.date);

        const countdown = document.createElement("small");
        const days = getDaysRemaining(assessment.date);

        if (days < 0) {
            countdown.textContent =
                "Past assessment · " + Math.abs(days) + " days ago";
        } else if (days === 0) {
            countdown.textContent = "Today!";
        } else if (days === 1) {
            countdown.textContent = "Tomorrow!";
        } else {
            countdown.textContent = days + " days remaining";
        }

        details.append(name, information, countdown);

        const deleteButton = document.createElement("button");
        deleteButton.className = "small-button delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            assessments = assessments.filter(
                a => a.id !== assessment.id
            );

            saveAssessments();
            updateCalendar();
        });

        item.append(details, deleteButton);
        assessmentList.appendChild(item);
    });
}

if (previousMonthButton) {
    previousMonthButton.addEventListener("click", () => {
        displayedMonth.setMonth(displayedMonth.getMonth() - 1);
        updateCalendar();
    });
}

if (nextMonthButton) {
    nextMonthButton.addEventListener("click", () => {
        displayedMonth.setMonth(displayedMonth.getMonth() + 1);
        updateCalendar();
    });
}


// ==========================================
// GRADE TRACKER
// ==========================================

const gradeSection = document.createElement("section");
gradeSection.className = "panel";
gradeSection.id = "grade-tracker";

gradeSection.innerHTML = `
    <div class="panel-heading">
        <div>
            <p class="eyebrow">TRACK YOUR PROGRESS</p>
            <h3>Grade Tracker</h3>
        </div>
        <span class="panel-symbol">📊</span>
    </div>

    <p>Record your results and keep track of your academic progress.</p>

    <form id="grade-form" class="grade-form">
        <input type="text" id="grade-name"
            placeholder="Assessment name..." required>

        <select id="grade-subject" required>
            <option value="">Choose subject</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Science">Science</option>
            <option value="English">English</option>
            <option value="Social Studies">Social Studies</option>
        </select>

        <select id="grade-category" required>
            <option value="">Assessment category</option>
            <option value="Test">Test</option>
            <option value="Quiz">Quiz</option>
            <option value="Assignment">Assignment</option>
            <option value="Project">Project</option>
            <option value="Exam">Exam</option>
        </select>

        <input type="number" id="grade-earned"
            placeholder="Your score" min="0" step="any" required>

        <input type="number" id="grade-total"
            placeholder="Total possible" min="0.01" step="any" required>

        <button type="submit">+ Add Grade</button>
    </form>

    <div class="grade-summary">
        <div class="grade-summary-card">
            <small>Overall Average</small>
            <h2 id="overall-average">--</h2>
        </div>

        <div class="grade-summary-card">
            <small>Grades Recorded</small>
            <h2 id="grade-count">0</h2>
        </div>
    </div>

    <h3>Subject Averages</h3>
    <div id="subject-averages" class="subject-averages"></div>

    <h3>Your Results</h3>
    <ul id="grade-list" class="grade-list">
        <li class="empty-message">No grades recorded yet.</li>
    </ul>
`;

const assessmentPanel = document.getElementById("assessments");

if (assessmentPanel) {
    assessmentPanel.insertAdjacentElement("afterend", gradeSection);
} else {
    document.querySelector("main")?.appendChild(gradeSection);
}

const gradeStyles = document.createElement("style");

gradeStyles.textContent = `
    .grade-form {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
        margin: 20px 0;
    }

    .grade-form input,
    .grade-form select {
        min-width: 0;
        padding: 12px;
        border: 1px solid #ddd;
        border-radius: 8px;
        font: inherit;
    }

    .grade-form button {
        padding: 12px;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        background: #6c63ff;
        color: white;
        font-weight: 600;
    }

    .grade-summary {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
        margin: 20px 0;
    }

    .grade-summary-card {
        padding: 18px;
        border-radius: 12px;
        background: #f0efff;
    }

    .grade-summary-card small {
        color: #666;
    }

    .grade-summary-card h2 {
        margin: 8px 0 0;
    }

    .subject-averages {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
        margin: 15px 0 25px;
    }

    .subject-average-card {
        padding: 12px;
        border-radius: 10px;
        background: #f4f5f9;
    }

    .subject-average-card strong {
        display: block;
        margin-bottom: 5px;
    }

    .grade-list {
        list-style: none;
        padding: 0;
    }

    .grade-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        padding: 14px;
        margin-bottom: 10px;
        border-radius: 10px;
        background: #f4f5f9;
    }

    .grade-details {
        display: flex;
        flex-direction: column;
        gap: 5px;
        min-width: 0;
    }

    .grade-details small {
        color: #777;
    }

    .grade-percentage {
        font-weight: 700;
        color: #6258df;
    }

    @media (max-width: 500px) {
        .grade-form,
        .subject-averages {
            grid-template-columns: 1fr;
        }

        .grade-item {
            flex-wrap: wrap;
        }
    }
`;

document.head.appendChild(gradeStyles);

let grades = JSON.parse(localStorage.getItem("grades")) || [];

const gradeForm = document.getElementById("grade-form");
const gradeName = document.getElementById("grade-name");
const gradeSubject = document.getElementById("grade-subject");
const gradeCategory = document.getElementById("grade-category");
const gradeEarned = document.getElementById("grade-earned");
const gradeTotal = document.getElementById("grade-total");

const gradeList = document.getElementById("grade-list");

function saveGrades() {
    localStorage.setItem("grades", JSON.stringify(grades));
}

if (gradeForm) {
    gradeForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = gradeName.value.trim();
        const subject = gradeSubject.value;
        const category = gradeCategory.value;
        const earned = Number(gradeEarned.value);
        const total = Number(gradeTotal.value);

        if (
            !name ||
            !subject ||
            !category ||
            !Number.isFinite(earned) ||
            !Number.isFinite(total) ||
            earned < 0 ||
            total <= 0 ||
            earned > total
        ) {
            alert("Please enter a valid grade. Your score cannot exceed the total.");
            return;
        }

        grades.push({
            id: Date.now(),
            name,
            subject,
            category,
            earned,
            total
        });

        gradeName.value = "";
        gradeSubject.value = "";
        gradeCategory.value = "";
        gradeEarned.value = "";
        gradeTotal.value = "";

        saveGrades();
        updateGrades();
    });
}

function updateGrades() {
    if (!gradeList) return;

    gradeList.innerHTML = "";

    document.getElementById("grade-count").textContent = grades.length;

    const totalEarned = grades.reduce(
        (sum, grade) => sum + grade.earned, 0
    );

    const totalPossible = grades.reduce(
        (sum, grade) => sum + grade.total, 0
    );

    const overallAverage = totalPossible > 0
        ? (totalEarned / totalPossible) * 100
        : null;

    document.getElementById("overall-average").textContent =
        overallAverage === null ? "--" : overallAverage.toFixed(1) + "%";

    const subjects = [
        "Mathematics",
        "Science",
        "English",
        "Social Studies"
    ];

    const subjectContainer = document.getElementById("subject-averages");
    subjectContainer.innerHTML = "";

    subjects.forEach(subject => {
        const subjectGrades = grades.filter(
            grade => grade.subject === subject
        );

        const earned = subjectGrades.reduce(
            (sum, grade) => sum + grade.earned, 0
        );

        const possible = subjectGrades.reduce(
            (sum, grade) => sum + grade.total, 0
        );

        const average = possible > 0
            ? (earned / possible) * 100
            : null;

        const card = document.createElement("div");
        card.className = "subject-average-card";

        const title = document.createElement("strong");
        title.textContent = subject;

        const result = document.createElement("span");
        result.textContent = average === null
            ? "No grades yet"
            : average.toFixed(1) + "%";

        card.append(title, result);
        subjectContainer.appendChild(card);
    });

    if (grades.length === 0) {
        gradeList.innerHTML =
            '<li class="empty-message">No grades recorded yet. Add your first result!</li>';
        return;
    }

    [...grades].reverse().forEach(grade => {
        const item = document.createElement("li");
        item.className = "grade-item";

        const details = document.createElement("div");
        details.className = "grade-details";

        const name = document.createElement("strong");
        name.textContent = grade.name;

        const information = document.createElement("small");
        information.textContent = grade.subject + " · " + grade.category;

        const score = document.createElement("small");
        score.textContent = grade.earned + " / " + grade.total;

        const percentage = document.createElement("span");
        percentage.className = "grade-percentage";
        percentage.textContent =
            ((grade.earned / grade.total) * 100).toFixed(1) + "%";

        details.append(name, information, score);

        const deleteButton = document.createElement("button");
        deleteButton.className = "small-button delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            grades = grades.filter(g => g.id !== grade.id);
            saveGrades();
            updateGrades();
        });

        item.append(details, percentage, deleteButton);
        gradeList.appendChild(item);
    });
}


// ==========================================
// STUDY TIMER
// ==========================================

let seconds = 25 * 60;
let timerInterval = null;
let sessions = 0;

const display = document.getElementById("timer-display");
const startButton = document.getElementById("start-timer");
const resetButton = document.getElementById("reset-timer");

function updateTimerDisplay() {
    if (!display) return;

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    display.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(remainingSeconds).padStart(2, "0");
}

if (startButton) {
    startButton.addEventListener("click", () => {
        if (timerInterval !== null) {
            clearInterval(timerInterval);
            timerInterval = null;
            startButton.textContent = "Resume";
            return;
        }

        startButton.textContent = "Pause";

        timerInterval = setInterval(() => {
            seconds--;
            updateTimerDisplay();

            if (seconds <= 0) {
                clearInterval(timerInterval);
                timerInterval = null;

                sessions++;

                const sessionCount = document.getElementById("session-count");
                if (sessionCount) sessionCount.textContent = sessions;

                startButton.textContent = "Start";
                seconds = 25 * 60;
                updateTimerDisplay();

                alert("Great work! Your study session is complete.");
            }
        }, 1000);
    });
}

if (resetButton) {
    resetButton.addEventListener("click", () => {
        clearInterval(timerInterval);
        timerInterval = null;
        seconds = 25 * 60;

        if (startButton) startButton.textContent = "Start";

        updateTimerDisplay();
    });
}


// ==========================================
// RESOURCE LIBRARY
// ==========================================

// Documents are stored in IndexedDB.
// Links and study guides are stored in localStorage.

const resourceSubjects = [
    "Mathematics",
    "Science",
    "English",
    "Social Studies"
];

let resources = JSON.parse(localStorage.getItem("studyhubResources")) || [];

function saveResources() {
    localStorage.setItem("studyhubResources", JSON.stringify(resources));
}


// ==========================================
// RESOURCE DOCUMENT DATABASE
// ==========================================

let resourceDB;

function openResourceDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open("StudyHubDocuments", 1);

        request.onupgradeneeded = event => {
            const db = event.target.result;

            if (!db.objectStoreNames.contains("documents")) {
                db.createObjectStore("documents", {
                    keyPath: "id"
                });
            }
        };

        request.onsuccess = event => {
            resourceDB = event.target.result;
            resolve(resourceDB);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

function saveDocument(file, id) {
    return new Promise((resolve, reject) => {
        const transaction = resourceDB.transaction(
            ["documents"],
            "readwrite"
        );

        const store = transaction.objectStore("documents");

        store.put({
            id,
            name: file.name,
            type: file.type,
            blob: file
        });

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
    });
}

function getDocument(id) {
    return new Promise((resolve, reject) => {
        const transaction = resourceDB.transaction(
            ["documents"],
            "readonly"
        );

        const request = transaction.objectStore("documents").get(id);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function deleteDocument(id) {
    return new Promise((resolve, reject) => {
        const transaction = resourceDB.transaction(
            ["documents"],
            "readwrite"
        );

        transaction.objectStore("documents").delete(id);

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
    });
}


// ==========================================
// CREATE RESOURCE LIBRARY INTERFACE
// ==========================================

const resourceSection = document.createElement("section");

resourceSection.className = "panel";
resourceSection.id = "resources";

resourceSection.innerHTML = `
    <div class="panel-heading">
        <div>
            <p class="eyebrow">YOUR PERSONAL LIBRARY</p>
            <h3>Resource Library</h3>
        </div>
        <span class="panel-symbol">📚</span>
    </div>

    <p>Keep your links, documents, and study guides organized in one place.</p>

    <form id="resource-form" class="resource-form">

        <input
            type="text"
            id="resource-title"
            placeholder="Resource title..."
            required
        >

        <select id="resource-subject" required>
            <option value="">Choose subject</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Science">Science</option>
            <option value="English">English</option>
            <option value="Social Studies">Social Studies</option>
        </select>

        <select id="resource-type" required>
            <option value="">Resource type</option>
            <option value="Link">Website link</option>
            <option value="Document">Document upload</option>
            <option value="Guide">Study guide</option>
        </select>

        <div id="resource-link-field" class="resource-field">
            <input
                type="url"
                id="resource-url"
                placeholder="https://example.com"
            >
        </div>

        <div id="resource-file-field" class="resource-field" hidden>
            <input
                type="file"
                id="resource-file"
                accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.jpeg,.png"
            >
            <small>Maximum recommended file size: 10 MB.</small>
        </div>

        <div id="resource-guide-field" class="resource-field" hidden>
            <textarea
                id="resource-content"
                placeholder="Write your study guide here..."
                rows="5"
            ></textarea>
        </div>

        <button type="submit">+ Add Resource</button>

    </form>

    <div class="resource-filters">
        <select id="resource-filter-subject">
            <option value="All">All Subjects</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Science">Science</option>
            <option value="English">English</option>
            <option value="Social Studies">Social Studies</option>
        </select>

        <select id="resource-filter-type">
            <option value="All">All Types</option>
            <option value="Link">Website Links</option>
            <option value="Document">Documents</option>
            <option value="Guide">Study Guides</option>
        </select>
    </div>

    <div id="resource-count" class="resource-count"></div>

    <div id="resource-list" class="resource-list">
        <p class="empty-message">No resources yet. Add your first one!</p>
    </div>
`;

if (gradeSection.parentNode) {
    gradeSection.insertAdjacentElement("afterend", resourceSection);
} else {
    document.querySelector("main")?.appendChild(resourceSection);
}


// ==========================================
// RESOURCE LIBRARY STYLING
// ==========================================

const resourceStyles = document.createElement("style");

resourceStyles.textContent = `
    .resource-form {
        display: grid;
        gap: 12px;
        margin: 20px 0;
    }

    .resource-form input,
    .resource-form select,
    .resource-form textarea,
    .resource-filters select {
        width: 100%;
        min-width: 0;
        padding: 12px;
        border: 1px solid #ddd;
        border-radius: 9px;
        font: inherit;
        background: white;
    }

    .resource-form textarea {
        resize: vertical;
    }

    .resource-form button {
        padding: 13px;
        border: none;
        border-radius: 9px;
        background: #6c63ff;
        color: white;
        font: inherit;
        font-weight: 600;
        cursor: pointer;
    }

    .resource-form button:hover {
        background: #574ee0;
    }

    .resource-field[hidden] {
        display: none;
    }

    .resource-field small {
        display: block;
        margin-top: 6px;
        color: #777;
    }

    .resource-filters {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
        margin: 20px 0;
    }

    .resource-count {
        color: #777;
        font-size: 13px;
        margin-bottom: 12px;
    }

    .resource-list {
        display: grid;
        gap: 12px;
    }

    .resource-card {
        padding: 16px;
        border: 1px solid #e7e7ef;
        border-radius: 12px;
        background: #fafaff;
        min-width: 0;
    }

    .resource-card h4 {
        margin: 0 0 8px;
        color: #20243a;
        overflow-wrap: anywhere;
    }

    .resource-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 10px;
    }

    .resource-tag {
        padding: 4px 9px;
        border-radius: 20px;
        background: #eeedff;
        color: #6258df;
        font-size: 12px;
    }

    .resource-description {
        color: #555;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        margin: 8px 0;
        line-height: 1.6;
    }

    .resource-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 12px;
    }

    .resource-actions button,
    .resource-actions a {
        padding: 8px 12px;
        border: none;
        border-radius: 7px;
        background: #eeedff;
        color: #5148c9;
        font: inherit;
        font-size: 13px;
        text-decoration: none;
        cursor: pointer;
    }

    .resource-actions .resource-delete {
        background: #fff0f0;
        color: #c04444;
    }

    .resource-link {
        color: #6258df;
        overflow-wrap: anywhere;
    }

    @media (max-width: 500px) {
        .resource-filters {
            grid-template-columns: 1fr;
        }
    }
`;

document.head.appendChild(resourceStyles);


// ==========================================
// RESOURCE FORM ELEMENTS
// ==========================================

const resourceForm = document.getElementById("resource-form");
const resourceTitle = document.getElementById("resource-title");
const resourceSubject = document.getElementById("resource-subject");
const resourceType = document.getElementById("resource-type");

const resourceURL = document.getElementById("resource-url");
const resourceFile = document.getElementById("resource-file");
const resourceContent = document.getElementById("resource-content");

const linkField = document.getElementById("resource-link-field");
const fileField = document.getElementById("resource-file-field");
const guideField = document.getElementById("resource-guide-field");

const resourceList = document.getElementById("resource-list");
const resourceCount = document.getElementById("resource-count");

const filterSubject = document.getElementById("resource-filter-subject");
const filterType = document.getElementById("resource-filter-type");


// ==========================================
// SHOW CORRECT RESOURCE INPUT
// ==========================================

resourceType.addEventListener("change", () => {
    const type = resourceType.value;

    linkField.hidden = type !== "Link";
    fileField.hidden = type !== "Document";
    guideField.hidden = type !== "Guide";

    resourceURL.required = type === "Link";
    resourceFile.required = type === "Document";
    resourceContent.required = type === "Guide";
});


// ==========================================
// ADD A RESOURCE
// ==========================================

resourceForm.addEventListener("submit", async event => {
    event.preventDefault();

    const title = resourceTitle.value.trim();
    const subject = resourceSubject.value;
    const type = resourceType.value;

    if (!title || !subject || !type) return;

    const id = "resource-" + Date.now() + "-" +
        Math.random().toString(36).slice(2, 8);

    const resource = {
        id,
        title,
        subject,
        type,
        created: new Date().toISOString()
    };

    try {
        if (type === "Link") {
            let url;

            try {
                url = new URL(resourceURL.value.trim());
            } catch {
                alert("Please enter a valid website URL.");
                return;
            }

            if (!["http:", "https:"].includes(url.protocol)) {
                alert("Please use a website link beginning with http:// or https://.");
                return;
            }

            resource.url = url.href;
        }

        if (type === "Document") {
            const file = resourceFile.files[0];

            if (!file) {
                alert("Please choose a document.");
                return;
            }

            if (file.size > 10 * 1024 * 1024) {
                alert("This file is larger than 10 MB. Please choose a smaller file.");
                return;
            }

            await openResourceDatabase();
            await saveDocument(file, id);

            resource.fileName = file.name;
            resource.fileType = file.type;
        }

        if (type === "Guide") {
            const content = resourceContent.value.trim();

            if (!content) {
                alert("Please write something in your study guide.");
                return;
            }

            resource.content = content;
        }

        resources.unshift(resource);
        saveResources();

        resourceForm.reset();

        linkField.hidden = false;
        fileField.hidden = true;
        guideField.hidden = true;

        resourceURL.required = false;
        resourceFile.required = false;
        resourceContent.required = false;

        updateResources();

    } catch (error) {
        console.error("Could not save resource:", error);
        alert("Something went wrong while saving. Please try again.");
    }
});


// ==========================================
// DISPLAY RESOURCES
// ==========================================

async function updateResources() {
    resourceList.innerHTML = "";

    const subjectChoice = filterSubject.value;
    const typeChoice = filterType.value;

    const filteredResources = resources.filter(resource => {
        const subjectMatches =
            subjectChoice === "All" || resource.subject === subjectChoice;

        const typeMatches =
            typeChoice === "All" || resource.type === typeChoice;

        return subjectMatches && typeMatches;
    });

    resourceCount.textContent =
        filteredResources.length + " resource(s)";

    if (filteredResources.length === 0) {
        resourceList.innerHTML =
            '<p class="empty-message">No matching resources found.</p>';
        return;
    }

    for (const resource of filteredResources) {
        const card = document.createElement("article");
        card.className = "resource-card";

        const title = document.createElement("h4");
        title.textContent = resource.title;

        const meta = document.createElement("div");
        meta.className = "resource-meta";

        const subjectTag = document.createElement("span");
        subjectTag.className = "resource-tag";
        subjectTag.textContent = resource.subject;

        const typeTag = document.createElement("span");
        typeTag.className = "resource-tag";
        typeTag.textContent = resource.type;

        meta.append(subjectTag, typeTag);

        const actions = document.createElement("div");
        actions.className = "resource-actions";

        card.append(title, meta);

        if (resource.type === "Link") {
            const link = document.createElement("a");
            link.className = "resource-link";
            link.href = resource.url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = resource.url;

            const openLink = document.createElement("a");
            openLink.href = resource.url;
            openLink.target = "_blank";
            openLink.rel = "noopener noreferrer";
            openLink.textContent = "Open Website";

            actions.appendChild(openLink);
            card.appendChild(link);
        }

        if (resource.type === "Guide") {
            const description = document.createElement("p");
            description.className = "resource-description";
            description.textContent = resource.content;

            const downloadGuide = document.createElement("button");
            downloadGuide.textContent = "Download Guide";

            downloadGuide.addEventListener("click", () => {
                const blob = new Blob(
                    [resource.title + "\n\n" + resource.content],
                    { type: "text/plain" }
                );

                const url = URL.createObjectURL(blob);
                const anchor = document.createElement("a");

                anchor.href = url;
                anchor.download = resource.title + ".txt";
                anchor.click();

                URL.revokeObjectURL(url);
            });

            actions.appendChild(downloadGuide);
            card.appendChild(description);
        }

        if (resource.type === "Document") {
            const fileName = document.createElement("p");
            fileName.className = "resource-description";
            fileName.textContent = "📄 " + resource.fileName;

            const downloadButton = document.createElement("button");
            downloadButton.textContent = "Download Document";

            downloadButton.addEventListener("click", async () => {
                try {
                    const documentData = await getDocument(resource.id);

                    if (!documentData) {
                        alert("This document could not be found in browser storage.");
                        return;
                    }

                    const url = URL.createObjectURL(documentData.blob);
                    const anchor = document.createElement("a");

                    anchor.href = url;
                    anchor.download = documentData.name;
                    anchor.click();

                    URL.revokeObjectURL(url);

                } catch (error) {
                    console.error(error);
                    alert("Could not download this document.");
                }
            });

            actions.appendChild(downloadButton);
            card.appendChild(fileName);
        }

        const deleteButton = document.createElement("button");
        deleteButton.className = "resource-delete";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async () => {
            const confirmed = confirm(
                "Are you sure you want to delete this resource?"
            );

            if (!confirmed) return;

            if (resource.type === "Document") {
                try {
                    await openResourceDatabase();
                    await deleteDocument(resource.id);
                } catch (error) {
                    console.error(error);
                }
            }

            resources = resources.filter(
                item => item.id !== resource.id
            );

            saveResources();
            updateResources();
        });

        actions.appendChild(deleteButton);
        card.appendChild(actions);

        resourceList.appendChild(card);
    }
}


// ==========================================
// RESOURCE FILTERS
// ==========================================

filterSubject.addEventListener("change", updateResources);
filterType.addEventListener("change", updateResources);


// ==========================================
// RESOURCE SIDEBAR NAVIGATION
// ==========================================

const sidebar = document.querySelector(".sidebar");
const sidebarNav = sidebar?.querySelector("nav");

if (sidebarNav && !document.getElementById("resources-nav-link")) {
    const resourceNavLink = document.createElement("a");

    resourceNavLink.id = "resources-nav-link";
    resourceNavLink.href = "#resources";
    resourceNavLink.textContent = "📚 Resources";

    sidebarNav.appendChild(resourceNavLink);
}


// ==========================================
// INITIAL DISPLAY
// ==========================================

updateAssignments();
updateCalendar();
updateGrades();
updateTimerDisplay();
updateResources();

