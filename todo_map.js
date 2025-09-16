// todo_map.js: gestione completa to-do list con Map

// Stato tasks come Map<string, Task>
let tasks = new Map();
let currentTaskFilter = 'all';
let currentTaskSearch = '';

// Aggiunge un task
function addTask(title) {
    if (!title.trim()) {
        showNotification("Inserisci il titolo del task!", 'error');
        return;
    }
    const id = Date.now().toString();
    const task = {
        id,
        title: title.trim(),
        done: false,
        createdAt: new Date()
    };
    tasks.set(id, task);
    renderTasks();
    updateTaskCounters();
    showNotification(`Task "${task.title}" aggiunto!`);
    const input = document.getElementById('taskInput');
    if(input) input.value = '';
}

// Toggle stato completato
function toggleDone(id) {
    if (tasks.has(id)) {
        const task = tasks.get(id);
        task.done = !task.done;
        tasks.set(id, task);
        renderTasks();
        updateTaskCounters();
        showNotification(`Task "${task.title}" marcato come ${task.done ? 'completato' : 'non completato'}.`);
    }
}

// Rimuove un task
function removeTask(id) {
    if (tasks.has(id) && confirm(`Sei sicuro di voler rimuovere il task "${tasks.get(id).title}"?`)) {
        tasks.delete(id);
        renderTasks();
        updateTaskCounters();
        showNotification("Task rimosso!");
    }
}

// Render con filtro e ricerca
function renderTasks() {
    const tasksList = document.getElementById('tasksList');
    if (!tasksList) return;
    tasksList.innerHTML = '';

    let filteredTasks = Array.from(tasks.values());

    if (currentTaskFilter === 'active') {
        filteredTasks = filteredTasks.filter(t => !t.done);
    } else if (currentTaskFilter === 'completed') {
        filteredTasks = filteredTasks.filter(t => t.done);
    }

    if (currentTaskSearch) {
        const searchTerm = currentTaskSearch.toLowerCase();
        filteredTasks = filteredTasks.filter(t => t.title.toLowerCase().includes(searchTerm));
    }

    // Ordina per data creazione crescente
    filteredTasks.sort((a, b) => a.createdAt - b.createdAt);

    if (filteredTasks.length === 0) {
        tasksList.innerHTML = `<div class="empty-state">Nessun task disponibile</div>`;
        return;
    }

    for (const task of filteredTasks) {
        const taskElement = document.createElement('div');
        taskElement.className = `task-item ${task.done ? 'done' : ''}`;
        taskElement.innerHTML = `
            <input type="checkbox" onchange="toggleDone('${task.id}')" ${task.done ? 'checked' : ''}>
            <span>${task.title}</span>
            <button onclick="removeTask('${task.id}')" title="Rimuovi task">🗑️</button>
        `;
        tasksList.appendChild(taskElement);
    }
}

// Aggiorna contatori task
function updateTaskCounters() {
    const total = tasks.size;
    const doneCount = Array.from(tasks.values()).filter(t => t.done).length;
    const activeCount = total - doneCount;
    const counterEl = document.getElementById('taskCount');
    if (counterEl) {
        counterEl.textContent = `${activeCount} attivi | ${doneCount} completati | ${total} totali`;
    }
}

// Gestione filtri
function filterTasks(filter) {
    currentTaskFilter = filter;
    renderTasks();
}

// Ricerca task
function searchTasks(searchTerm) {
    currentTaskSearch = searchTerm;
    renderTasks();
}

// Operazioni bulk
function clearCompletedTasks() {
    const completedTasks = Array.from(tasks.values()).filter(t => t.done);
    if (completedTasks.length === 0) {
        showNotification("Nessun task completato da rimuovere", 'info');
        return;
    }
    if (confirm(`Rimuovere ${completedTasks.length} task completati?`)) {
        for (const task of completedTasks) {
            tasks.delete(task.id);
        }
        renderTasks();
        updateTaskCounters();
        showNotification(`${completedTasks.length} task completati rimossi`);
    }
}

function markAllDone() {
    for (const task of tasks.values()) {
        task.done = true;
        tasks.set(task.id, task);
    }
    renderTasks();
    updateTaskCounters();
    showNotification("Tutti i task marcati come completati");
}

function removeAllTasks() {
    if (confirm("Sei sicuro di voler rimuovere tutti i task?")) {
        tasks.clear();
        renderTasks();
        updateTaskCounters();
        showNotification("Tutti i task rimossi");
    }
}

// Funzione Promise: fetch tasks fake da JSONPlaceholder
function fetchFakeTasks() {
    fetch('https://jsonplaceholder.typicode.com/todos?_limit=5')
    .then(response => response.json())
    .then(data => {
        data.forEach(item => {
            tasks.set(item.id.toString(), {
                id: item.id.toString(),
                title: item.title,
                done: item.completed,
                createdAt: new Date()
            });
        });
        renderTasks();
        updateTaskCounters();
        showNotification("Fake tasks importati da JSONPlaceholder");
    })
    .catch(error => {
        showNotification("Errore nel fetch dei task fake", 'error');
        console.error(error);
    });
}

// Aggiunge singolo fake task JSONPlaceholder
function addFakeTask() {
    fetch('https://jsonplaceholder.typicode.com/todos/1')
    .then(response => response.json())
    .then(data => {
        if (data && data.title) {
            tasks.set(data.id.toString(), {
                id: data.id.toString(),
                title: data.title,
                done: data.completed,
                createdAt: new Date()
            });
            renderTasks();
            updateTaskCounters();
            showNotification(`Fake task "${data.title}" aggiunto!`);
        }
    })
    .catch(error => {
        showNotification("Errore nell'aggiunta fake task", 'error');
        console.error(error);
    });
}
