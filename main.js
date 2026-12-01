
class Student {
    
    #name;
    #sub1;
    #sub2;
    #sub3;
    #attendance;

    constructor(name, sub1, sub2, sub3, attendance) {
        this.name = name;
        this.sub1 = sub1;
        this.sub2 = sub2;
        this.sub3 = sub3;
        this.attendance = attendance;
    }


    set name(value) {
        if (!value || value.trim() === "") {
            throw new Error("خطأ: يرجى إدخال اسم الطالب.");
        }
        this.#name = value.trim();
    }

    set sub1(value) {
        this.#validateScore(value, "المادة الأولى");
        this.#sub1 = Number(value);
    }

    set sub2(value) {
        this.#validateScore(value, "المادة الثانية");
        this.#sub2 = Number(value);
    }

    set sub3(value) {
        this.#validateScore(value, "المادة الثالثة");
        this.#sub3 = Number(value);
    }

    set attendance(value) {
        if (value === "" || value === null || isNaN(value) || Number(value) < 0 || Number(value) > 100) {
            throw new Error("خطأ: نسبة الحضور يجب أن تكون رقماً بين 0 و 100 ولا تُترك فارغة.");
        }
        this.#attendance = Number(value);
    }

    
    #validateScore(value, subjectName) {
        if (value === "" || value === null || isNaN(value) || Number(value) < 0 || Number(value) > 100) {
            throw new Error(`خطأ: درجة ${subjectName} يجب أن تكون رقماً بين 0 و 100 ولا تُترك فارغة.`);
        }
    }

    get name() {
        return this.#name;
    }

    get attendance() {
        return this.#attendance;
    }

    
    getAverage() {
        return (this.#sub1 + this.#sub2 + this.#sub3) / 3;
    }
}

const studentsList = [];
let isSortedByAverage = false;
let successTimeoutId = null;


const nameInput = document.getElementById("studentName");
const sub1Input = document.getElementById("subject1");
const sub2Input = document.getElementById("subject2");
const sub3Input = document.getElementById("subject3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");
const sortAvgBtn = document.getElementById("sortAvgBtn");
const searchStudentInput = document.getElementById("searchStudentInput");
const themeToggleBtn = document.getElementById("themeToggleBtn");

const errorBox = document.getElementById("errorBox");
const successBox = document.getElementById("successBox");
const studentsListBox = document.getElementById("studentsListBox");
const mercyReportBox = document.getElementById("mercyReportBox");


function showSuccessMessage(message) {
    clearTimeout(successTimeoutId);
    successBox.textContent = message;
    successBox.classList.remove("d-none");

    successTimeoutId = setTimeout(() => {
        successBox.classList.add("d-none");
        successBox.textContent = "";
    }, 3000);
}


function renderStudentsList() {
    if (studentsList.length === 0) {
        studentsListBox.innerHTML = `<p class="text-muted text-center my-3">لم يتم إضافة أي طلاب بعد.</p>`;
        return;
    }

    const searchQuery = searchStudentInput.value.trim().toLowerCase();

    const displayList = studentsList
        .map((student, originalIndex) => ({ student, originalIndex }))
        .filter(({ student }) => student.name.toLowerCase().includes(searchQuery));

    if (isSortedByAverage) {
        displayList.sort((a, b) => b.student.getAverage() - a.student.getAverage());
    }

    if (displayList.length === 0) {
        studentsListBox.innerHTML = `<p class="text-muted text-center my-3">لا توجد نتائج مطابقة لبحثك.</p>`;
        return;
    }

    const htmlContent = displayList
        .map(({ student, originalIndex }) => {
            const avg = student.getAverage().toFixed(2);
            return `
                <div class="student-item d-flex justify-content-between align-items-center">
                    <div>
                        <span class="fw-bold">${originalIndex + 1}. ${student.name}</span>
                        <small class="d-block text-muted">نسبة الحضور: ${student.attendance}%</small>
                    </div>
                    <span class="badge bg-primary rounded-pill">المتوسط: ${avg}</span>
                </div>
            `;
        })
        .join("");

    studentsListBox.innerHTML = htmlContent;
}

addStudentBtn.onclick = function () {
    errorBox.classList.add("d-none");
    errorBox.textContent = "";
    successBox.classList.add("d-none");

    try {
        const newStudent = new Student(
            nameInput.value,
            sub1Input.value,
            sub2Input.value,
            sub3Input.value,
            attendanceInput.value
        );

        studentsList.push(newStudent);

        renderStudentsList();

        showSuccessMessage(`تمت إضافة الطالب "${newStudent.name}" بنجاح.`);

        nameInput.value = "";
        sub1Input.value = "";
        sub2Input.value = "";
        sub3Input.value = "";
        attendanceInput.value = "";
        nameInput.focus();

    } catch (error) {
        errorBox.textContent = error.message;
        errorBox.classList.remove("d-none");
    }
};

searchStudentInput.addEventListener("input", renderStudentsList);

sortAvgBtn.onclick = function () {
    isSortedByAverage = !isSortedByAverage;
    sortAvgBtn.textContent = isSortedByAverage ? "↩️ الترتيب الأصلي" : "↕️ ترتيب بالأعلى متوسط";
    renderStudentsList();
};

themeToggleBtn.onclick = function () {
    const htmlEl = document.documentElement;
    const isDark = htmlEl.getAttribute("data-theme") === "dark";

    if (isDark) {
        htmlEl.setAttribute("data-theme", "light");
        themeToggleBtn.textContent = "🌙 الوضع الداكن";
    } else {
        htmlEl.setAttribute("data-theme", "dark");
        themeToggleBtn.textContent = "☀️ الوضع الفاتح";
    }
};

mercyBtn.onclick = function () {
    const strugglingStudents = studentsList.filter(student => {
        const avg = student.getAverage();
        return avg >= 40 && avg <= 49;
    });

    if (strugglingStudents.length === 0) {
        mercyReportBox.innerHTML = `
            <div class="alert alert-info mb-0 text-center">
                لا يوجد طلاب متعثرون تنطبق عليهم شروط الرأفة (المتوسط بين 40 و 49) حالياً.
            </div>
        `;
        return;
    }

    const updatedStudents = strugglingStudents.map(student => {
        return {
            name: student.name,
            oldAvg: student.getAverage(),
            newAvg: student.getAverage() + 5
        };
    });

    const totalNewAverages = updatedStudents.reduce((sum, item) => sum + item.newAvg, 0);
    const overallAverageAfterMercy = (totalNewAverages / updatedStudents.length).toFixed(2);

    const namesListHTML = updatedStudents
        .map(s => `<li><strong>${s.name}</strong> (قبل: ${s.oldAvg.toFixed(1)} ⬅️ بعد: <span class="text-success fw-bold">${s.newAvg.toFixed(1)}</span>)</li>`)
        .join("");

    mercyReportBox.innerHTML = `
        <div class="p-3 bg-warning bg-opacity-10 border border-warning rounded-3">
            <p class="mb-2"><strong>عدد الطلاب المستحقين للرأفة:</strong> <span class="badge bg-dark">${updatedStudents.length}</span></p>
            <p class="mb-1"><strong>أسماء الطلاب وتعديل الدرجات:</strong></p>
            <ul class="mb-3">
                ${namesListHTML}
            </ul>
            <hr>
            <p class="mb-0 fs-6"><strong>المتوسط العام لدرجاتهم بعد التعديل:</strong> <span class="text-primary fw-bold fs-5">${overallAverageAfterMercy}</span></p>
        </div>
    `;
};