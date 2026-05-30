const todo = document.querySelector("#to-do");
const progress = document.querySelector("#progress");
const done = document.querySelector("#done");
let dragElement = null;

console.log(todo, progress, done);

// ========== LOCALSTORAGE FUNCTIONS ==========

function saveTasksToLocalStorage() {
    const tasks = {
        todo: getTasks(todo),
        progress: getTasks(progress),
        done: getTasks(done)
    };
    localStorage.setItem("kanbanTasks", JSON.stringify(tasks));
    console.log("Tasks saved:", tasks);
}

function getTasks(column) {
    const tasks = [];
    column.querySelectorAll(".task").forEach(task => {
        const title = task.querySelector("h2")?.textContent || "";
        const description = task.querySelector("p")?.textContent || "";
        tasks.push({ title, description });
    })
    return tasks;
}

function loadTasksFromLocalStorage() {
    const saved = localStorage.getItem("kanbanTasks");
    
    if (saved) {
        const tasks = JSON.parse(saved);
        
        // Load To Do tasks
        tasks.todo.forEach(task => {
            addTaskToColumn(todo, task.title, task.description);
        })
        
        // Load Progress tasks
        tasks.progress.forEach(task => {
            addTaskToColumn(progress, task.title, task.description);
        })
        
        // Load Done tasks
        tasks.done.forEach(task => {
            addTaskToColumn(done, task.title, task.description);
        })
        
        console.log("Tasks loaded from localStorage");
    }
}

function addTaskToColumn(column, title, description) {
    const newTask = document.createElement("div");
    newTask.classList.add("task");
    newTask.draggable = true;
    newTask.innerHTML = `
        <h2>${title}</h2>
        <p>${description}</p>
        <button class="delete-btn">Delete</button>
    `;
    
    column.appendChild(newTask);
    addDragListener(newTask);
    
    // Delete button
    const deleteBtn = newTask.querySelector(".delete-btn");
    deleteBtn.addEventListener("click", () => {
        newTask.remove();
        updateTaskCount();
        saveTasksToLocalStorage();  // Save after delete
    })
}

// ========== UPDATE TASK COUNT ==========
function updateTaskCount() {
    const todoCount = todo.querySelectorAll(".task").length;
    const progressCount = progress.querySelectorAll(".task").length;
    const doneCount = done.querySelectorAll(".task").length;
    
    todo.querySelector(".task-count").textContent = todoCount;
    progress.querySelector(".task-count").textContent = progressCount;
    done.querySelector(".task-count").textContent = doneCount;
}

function addDragListener(task) {
    task.addEventListener("dragstart", (e) => {
        dragElement = task;
        console.log("Started dragging:", task);
        e.dataTransfer.effectAllowed = "move";
    })
}

function godoevent(evt) {
    evt.addEventListener("dragenter", (e) => {
        e.preventDefault();
        evt.classList.add("hover-over")
    })
    
    evt.addEventListener("dragleave", (e) => {
        e.preventDefault();
        evt.classList.remove("hover-over")
    })
    
    evt.addEventListener("dragover", (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
    })
    
    evt.addEventListener("drop", (e) => {
        e.preventDefault();
        console.log("Dropped", dragElement, "into", evt);
        
        if (dragElement.classList.contains("task")) {
            evt.appendChild(dragElement);
            updateTaskCount();
            saveTasksToLocalStorage();  // ✅ Save after drag
        }
        
        evt.classList.remove("hover-over");
        dragElement = null;
    })
}

godoevent(todo);
godoevent(progress);
godoevent(done);

// ========== MODAL FUNCTIONALITY ==========

const toggleModal = document.querySelector("#toggle-modal");
const modal = document.querySelector(".modal-add-new-task");
const bgModal = document.querySelector(".modal-add-new-task .bg");
const addNewTaskBtn = document.querySelector("#add-new-task");
const taskTitleInput = document.querySelector("input[placeholder='task title']");
const taskDescInput = document.querySelector("textarea[placeholder='write the text']");

// Modal open
toggleModal.addEventListener("click", () => {
    modal.classList.add("active");
    taskTitleInput.focus();
})

// Modal close
bgModal.addEventListener("click", () => {
    modal.classList.remove("active");
})

// Add new task
addNewTaskBtn.addEventListener("click", () => {
    const title = taskTitleInput.value.trim();
    const description = taskDescInput.value.trim();
    
    if (!title || !description) {
        alert("Please fill both fields!");
        return;
    }
    
    // Add to Todo column
    addTaskToColumn(todo, title, description);
    
    // Update count
    updateTaskCount();
    
    // Save to localStorage
    saveTasksToLocalStorage();  // ✅ Save after adding
    
    // Clear form
    taskTitleInput.value = "";
    taskDescInput.value = "";
    
    // Close modal
    modal.classList.remove("active");
})

// ========== LOAD DATA ON PAGE LOAD ==========
window.addEventListener("load", () => {
    loadTasksFromLocalStorage();  // ✅ Load tasks
    updateTaskCount();
})