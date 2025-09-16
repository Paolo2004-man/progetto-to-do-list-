// todo_array.js: gestione to-do list usando array

// Stato tasks come array
let tasks = [];
let currentFilter = 'all';
let currentSearch = '';

// Task esempio:
// { id: number, title: string, done: boolean, createdAt: Date }

// Aggiunge un task
function addTaskArray(title) {
    if (!title.trim()) {
        showNotification("Inserisci il titolo del task!", 'error');
        return;
    }
    const task = {
        id: Date.now(),
        title: title.trim(),
        done: false,
        createdAt: new Date()
    };
    tasks.push(task);
    renderTasksArray();
    updateTaskCountersArray();
    showNotification(`Task "${task.title}" aggiunto!`);
    const input = document.getElementById('taskInputArray');
    if(input) input.value = '';
}

// Toggle stato completamento
function toggleDoneArray(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {...task, done: !task.done};
        }
        return task;
    });
    renderTasksArray();
    updateTaskCountersArray();
    const task = tasks.find(t => t.id === id);
    if(task) {
        showNotification(`Task "${task.title}" marcato come ${task.done ? 'completato' : 'non completato'}.`);
    }
}

// Rimuove un task
function removeTaskArray(id) {
    const task = tasks.find(t => t.id === id);
    if (task && confirm(`Sei sicuro di voler rimuovere il task "${task.title}"?`)) {
        tasks = tasks.filter(t => t.id !== id);
        renderTasksArray();
        updateTaskCountersArray();
        showNotification("Task rimosso!");
    }
}

// Render con filtro e ricerca
function renderTasksArray() {
    const tasksList = document.getElementById('tasksListArray');
    if (!tasksList) return;
    tasksList.innerHTML = '';

    let filteredTasks = tasks;

    if (currentFilter === 'active') {
        filteredTasks = filteredTasks.filter(t => !t.done);
    } else if (currentFilter === 'completed') {
        filteredTasks = filteredTasks.filter(t => t.done);
    }

    if (currentSearch) {
        const searchTerm = currentSearch.toLowerCase();
        filteredTasks = filteredTasks.filter(t => t.title.toLowerCase().includes(searchTerm));
    }

    // Ordina per data crescente
    filteredTasks.sort((a, b) => a.createdAt - b.createdAt);

    if (filteredTasks.length === 0) {
        tasksList.innerHTML = `<div class="empty-state">Nessun task disponibile</div>`;
        return;
    }

    filteredTasks.forEach(task => {
        const taskElement = document.createElement('div');
        taskElement.className = `task-item ${task.done ? 'done' : ''}`;
        taskElement.innerHTML = `
            <input type="checkbox" onchange="toggleDoneArray(${task.id})" ${task.done ? 'checked' : ''}>
            <span>${task.title}</span>
            <button onclick="removeTaskArray(${task.id})" title="Rimuovi task">🗑️</button>
        `;
        tasksList.appendChild(taskElement);
    });
}

// Aggiorna contatori
function updateTaskCountersArray() {
    const total = tasks.length;
    const doneCount = tasks.filter(t => t.done).length;
    const activeCount = total - doneCount;
    const counterEl = document.getElementById('taskCountArray');
    if (counterEl) {
        counterEl.textContent = `${activeCount} attivi | ${doneCount} completati | ${total} totali`;
    }
}

// Gestione filtri
function filterTasksArray(filter) {
    currentFilter = filter;
    renderTasksArray();
}

// Ricerca task
function searchTasksArray(searchTerm) {
    currentSearch = searchTerm;
    renderTasksArray();
}

// Operazioni bulk
function clearCompletedTasksArray() {
    const completedCount = tasks.filter(t => t.done).length;
    if (completedCount === 0) {
        showNotification("Nessun task completato da rimuovere", 'info');
        return;
    }
    if (confirm(`Rimuovere ${completedCount} task completati?`)) {
        tasks = tasks.filter(t => !t.done);
        renderTasksArray();
        updateTaskCountersArray();
        showNotification(`${completedCount} task completati rimossi`);
    }
}

function markAllDoneArray() {
    tasks = tasks.map(t => ({...t, done: true}));
    renderTasksArray();
    updateTaskCountersArray();
    showNotification("Tutti i task marcati come completati");
}

function removeAllTasksArray() {
    if (confirm("Sei sicuro di voler rimuovere tutti i task?")) {
        tasks = [];
        renderTasksArray();
        updateTaskCountersArray();
        showNotification("Tutti i task rimossi");
    }
}

// Funzione Promise: fetch tasks fake da JSONPlaceholder
function fetchFakeTasksArray() {
    fetch('https://jsonplaceholder.typicode.com/todos?_limit=5')
    .then(response => response.json())
    .then(data => {
        data.forEach(item => {
            tasks.push({
                id: item.id,
                title: item.title,
                done: item.completed,
                createdAt: new Date()
            });
        });
        renderTasksArray();
        updateTaskCountersArray();
        showNotification("Fake tasks importati da JSONPlaceholder");
    })
    .catch(error => {
        showNotification("Errore nel fetch dei task fake", 'error');
        console.error(error);
    });
}

// Aggiunge fake task singolo
function addFakeTaskArray() {
    fetch('https://jsonplaceholder.typicode.com/todos/1')
    .then(response => response.json())
    .then(data => {
        if (data && data.title) {
            tasks.push({
                id: data.id,
                title: data.title,
                done: data.completed,
                createdAt: new Date()
            });
            renderTasksArray();
            updateTaskCountersArray();
            showNotification(`Fake task "${data.title}" aggiunto!`);
        }
    })
    .catch(error => {
        showNotification("Errore nell'aggiunta fake task", 'error');
        console.error(error);
    });
}

// Funzione notifica semplice (puoi riutilizzare anche da altro codice)
function showNotification(message, type = 'success') {
    const oldNotification = document.querySelector('.notification');
    if (oldNotification) oldNotification.remove();

    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 5px;
        color: white;
        font-weight: bold;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;

    if (type === 'success') notification.style.background = '#27ae60';
    else if (type === 'error') notification.style.background = '#e74c3c';
    else if (type === 'info') notification.style.background = '#3498db';

    document.body.appendChild(notification);

    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 3000);
}
