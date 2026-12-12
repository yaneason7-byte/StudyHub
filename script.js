
// ==========================================
// DISPLAY TODAY'S DATE
// ==========================================

const today = document.getElementById("today");

today.textContent = new Date().toLocaleDateString("en-CA", {
    year: "numeric",
    month: "long",
    day: "numeric"
});


// ==========================================
// ASSIGNMENT TRACKER
// ==========================================

const form = document.getElementById("assignment-form");
const input = document.getElementById("assignment-input");
const subjectInput = document.getElementById("assignment-subject");
const dateInput = document.getElementById("assignment-date");
const list = document.getElementById("assignment-list");

let assignments =
    JSON.parse(localStorage.getItem("assignments")) || [];

function updateAssignments() {
    assignments.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
    });

    localStorage.setItem("assignments", JSON.stringify(assignments));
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

        if (assignment.dueDate) {
            dueDate.textContent =
                "Due: " + new Date(
                    assignment.dueDate + "T00:00:00"
                ).toLocaleDateString("en-CA", {
                    month: "short",
                    day: "numeric",
                    year: "numeric"
                });
        } else {
            dueDate.textContent = "No due date";
        }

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

    document.getElementById("total-count").textContent =
        assignments.length;

    document.getElementById("completed-count").textContent =
        assignments.filter(a => a.done).length;
}

form.addEventListener("submit", function(event) {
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

let assessments =
    JSON.parse(localStorage.getItem("assessments")) || [];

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

assessmentForm.addEventListener("submit", function(event) {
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

function updateCalendar() {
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

previousMonthButton.addEventListener("click", () => {
    displayedMonth.setMonth(displayedMonth.getMonth() - 1);
    updateCalendar();
});

nextMonthButton.addEventListener("click", () => {
    displayedMonth.setMonth(displayedMonth.getMonth() + 1);
    updateCalendar();
});


// ==========================================
// GRADE TRACKER
// ==========================================

// Create the Grade Tracker automatically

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

        <input
            type="text"
            id="grade-name"
            placeholder="Assessment name..."
            required
        >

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

        <input
            type="number"
            id="grade-earned"
            placeholder="Your score"
            min="0"
            step="any"
            required
        >

        <input
            type="number"
            id="grade-total"
            placeholder="Total possible"
            min="0.01"
            step="any"
            required
        >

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

// Place it underneath the assessment calendar
const assessmentPanel = document.getElementById("assessments");

if (assessmentPanel) {
    assessmentPanel.insertAdjacentElement("afterend", gradeSection);
} else {
    document.querySelector("main").appendChild(gradeSection);
}


// Grade Tracker styling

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


// Load saved grades

let grades =
    JSON.parse(localStorage.getItem("grades")) || [];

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


// Add a new grade

gradeForm.addEventListener("submit", function(event) {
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
        total <= 0
    ) {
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


// Calculate and display averages

function updateGrades() {
    gradeList.innerHTML = "";

    document.getElementById("grade-count").textContent =
        grades.length;

    // Overall weighted average
    const totalEarned = grades.reduce(
        (sum, grade) => sum + grade.earned,
        0
    );

    const totalPossible = grades.reduce(
        (sum, grade) => sum + grade.total,
        0
    );

    const overallAverage = totalPossible > 0
        ? (totalEarned / totalPossible) * 100
        : null;

    document.getElementById("overall-average").textContent =
        overallAverage === null
            ? "--"
            : overallAverage.toFixed(1) + "%";


    // Subject averages
    const subjects = [
        "Mathematics",
        "Science",
        "English",
        "Social Studies"
    ];

    const subjectContainer =
        document.getElementById("subject-averages");

    subjectContainer.innerHTML = "";

    subjects.forEach(subject => {
        const subjectGrades = grades.filter(
            grade => grade.subject === subject
        );

        const earned = subjectGrades.reduce(
            (sum, grade) => sum + grade.earned,
            0
        );

        const possible = subjectGrades.reduce(
            (sum, grade) => sum + grade.total,
            0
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


    // Display individual results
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
        information.textContent =
            grade.subject + " · " + grade.category;

        const score = document.createElement("small");
        score.textContent =
            grade.earned + " / " + grade.total;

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
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    display.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(remainingSeconds).padStart(2, "0");
}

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

            document.getElementById("session-count").textContent =
                sessions;

            startButton.textContent = "Start";
            seconds = 25 * 60;
            updateTimerDisplay();

            alert("Great work! Your study session is complete.");
        }
    }, 1000);
});

resetButton.addEventListener("click", () => {
    clearInterval(timerInterval);
    timerInterval = null;
    seconds = 25 * 60;
    startButton.textContent = "Start";
    updateTimerDisplay();
});


// ==========================================
// INITIAL DISPLAY
// ==========================================

updateAssignments();
updateCalendar();
updateGrades();
updateTimerDisplay();
