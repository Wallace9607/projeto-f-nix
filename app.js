// --- FORMATADOR DE DATA ISO ---
function getISODate(dateObj) {
    return dateObj.toISOString().split('T')[0];
}

// --- CONFIGURAÇÃO E DATA ATIVA ---
let activeDate = new Date(); // Inicia o App no dia de hoje

// --- BANCO DE DADOS DE CONFIGURAÇÃO DO DESAFIO ---
const DEFAULT_SYSTEM_SETTINGS = {
    profile: {
        name: "Recruta",
        startDate: getISODate(new Date()), // Data inicial real do desafio
        weightStart: 80.0,
        weightTarget: 72.0,
        waterGoal: 3000
    },
    // O histórico guarda as ações amarradas às respectivas datas (formato 'YYYY-MM-DD')
    history: {} 
};

// --- FICHAS DE TREINO (MUSCULAÇÃO) ---
const WORKOUT_SHEETS = {
    A: {
        label: "Ficha A (Peito/Ombro)",
        exercises: [
            { id: "a1", name: "Supino Reto (Barra)", sets: 4, reps: 10 },
            { id: "a2", name: "Supino Inclinado (Halteres)", sets: 3, reps: 12 },
            { id: "a3", name: "Crucifixo", sets: 3, reps: 12 },
            { id: "a4", name: "Desenvolvimento Militar", sets: 4, reps: 10 },
            { id: "a5", name: "Elevação Lateral", sets: 3, reps: 15 },
            { id: "a6", name: "Tríceps Corda (Pulley)", sets: 3, reps: 12 },
            { id: "a7", name: "Tríceps Testa", sets: 3, reps: 12 }
        ]
    },
    B: {
        label: "Ficha B (Costas/Bíceps)",
        exercises: [
            { id: "b1", name: "Puxada pela Frente", sets: 4, reps: 10 },
            { id: "b2", name: "Remada Curvada", sets: 4, reps: 10 },
            { id: "b3", name: "Remada Unilateral", sets: 3, reps: 12 },
            { id: "b4", name: "Pulldown", sets: 3, reps: 12 },
            { id: "b5", name: "Rosca Direta", sets: 3, reps: 12 },
            { id: "b6", name: "Rosca Alternada", sets: 3, reps: 12 },
            { id: "b7", name: "Rosca Martelo", sets: 3, reps: 12 }
        ]
    },
    C: {
        label: "Ficha C (Pernas)",
        exercises: [
            { id: "c1", name: "Agachamento Livre", sets: 4, reps: 10 },
            { id: "c2", name: "Leg Press", sets: 4, reps: 12 },
            { id: "c3", name: "Cadeira Extensora", sets: 3, reps: 15 },
            { id: "c4", name: "Mesa Flexora", sets: 3, reps: 15 },
            { id: "c5", name: "Cadeira Adutora", sets: 3, reps: 15 },
            { id: "c6", name: "Panturrilha em Pé", sets: 4, reps: 20 }
        ]
    }
};

// --- ESTRUTURA PARA DIA NOVO SEM REGISTRO ---
function createEmptyDayTemplate() {
    return {
        waterConsumed: 0,
        weightRegistered: 0,
        workoutCompleted: false,
        workout: {
            activeSheet: "A",
            log: {} // { exerciseId: { done: bool, weight: number|null } }
        },
        cardios: [], // Array de objetos { type, duration, distance }
        sleep: {
            bedtime: "",
            waketime: "",
            quality: ""
        },
        meals: [
            { name: "Café da Manhã", completed: false },
            { name: "Almoço", completed: false },
            { name: "Café da Tarde", completed: false },
            { name: "Jantar", completed: false },
            { name: "Ceia", completed: false }
        ],
        habits: [
            { id: "sleep", text: "Dormi pelo menos 7 a 8 horas", completed: false },
            { id: "diet", text: "Segui a Dieta à risca", completed: false },
            { id: "workout", text: "Fiz musculação ou cardio hoje", completed: false },
            { id: "water", text: "Bati a meta individual de hidratação", completed: false }
        ]
    };
}

// Inicializa ou busca base de dados persistente
let db = JSON.parse(localStorage.getItem('FENIX_SYSTEM_DB')) || DEFAULT_SYSTEM_SETTINGS;

function saveDatabase() {
    localStorage.setItem('FENIX_SYSTEM_DB', JSON.stringify(db));
    renderActiveDateData();
}

// Retorna os dados do dia selecionado, criando um template zerado caso ainda não haja dados salvos para ele
function getActiveDayData() {
    const key = getISODate(activeDate);
    if (!db.history[key]) {
        db.history[key] = createEmptyDayTemplate();
    }
    return db.history[key];
}

// --- CÁLCULO DE SEQUÊNCIA (STREAK) ---
function calculateStreak() {
    let streak = 0;
    let cursor = new Date();
    while (true) {
        const key = getISODate(cursor);
        const day = db.history[key];
        if (!day) break;
        const workoutOk = day.habits?.find(h => h.id === 'workout')?.completed;
        const dietOk = day.habits?.find(h => h.id === 'diet')?.completed;
        if (workoutOk && dietOk) {
            streak++;
            cursor.setDate(cursor.getDate() - 1);
        } else {
            break;
        }
    }
    return streak;
}

// --- NAVEGADOR DE DATAS DO HISTÓRICO ---
window.changeActiveDate = function(offsetDays) {
    activeDate.setDate(activeDate.getDate() + offsetDays);
    renderActiveDateData();
};

// --- ROTEADOR SPA NATIVO ---
document.querySelectorAll('.nav-item').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
        this.classList.add('active');
        
        const target = this.getAttribute('data-target');
        document.querySelectorAll('.app-view').forEach(view => view.classList.remove('active-view'));
        document.getElementById(`view-${target}`).classList.add('active-view');
        
        if (target === 'evolucao') {
            initEvolutionChart();
        }

        closeMobileSidebar();
    });
});

// --- MENU MOBILE (SIDEBAR OFF-CANVAS) ---
function openMobileSidebar() {
    document.querySelector('.sidebar').classList.add('open');
    document.getElementById('sidebar-overlay').classList.add('active');
}
function closeMobileSidebar() {
    document.querySelector('.sidebar').classList.remove('open');
    document.getElementById('sidebar-overlay').classList.remove('active');
}
document.getElementById('mobile-menu-toggle')?.addEventListener('click', openMobileSidebar);
document.getElementById('sidebar-overlay')?.addEventListener('click', closeMobileSidebar);

// --- EXECUÇÃO DE INICIALIZAÇÃO ---
window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        const loader = document.getElementById('loader');
        if(loader) loader.classList.add('hidden');
        lucide.createIcons();
    }, 500);

    bindSettingsFields();
    renderActiveDateData();
    initForms();
});

// --- RENDERIZADOR BASEADO NA DATA ATIVA ---
function renderActiveDateData() {
    const dayData = getActiveDayData();
    const formattedDateString = activeDate.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' }).toUpperCase();
    
    // Cabeçalho e Identidade
    document.getElementById('user-greeting').textContent = `Olá, ${db.profile.name}!`;
    document.getElementById('header-date').textContent = formattedDateString;
    
    // Calcula em que dia do desafio está
    const start = new Date(db.profile.startDate + "T00:00:00");
    const current = new Date(getISODate(activeDate) + "T00:00:00");
    const diffTime = current - start;
    const currentChallengeDay = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    
    const dayLabel = document.getElementById('challenge-day-label');
    const progressBar = document.getElementById('challenge-progress-bar');
    const daysRemaining = document.getElementById('challenge-days-remaining');
    const percentLabel = document.getElementById('challenge-percent-label');

    if (currentChallengeDay > 0 && currentChallengeDay <= 90) {
        dayLabel.textContent = `Dia ${currentChallengeDay} de 90`;
        const percentage = (currentChallengeDay / 90) * 100;
        progressBar.style.width = `${percentage}%`;
        daysRemaining.textContent = `${90 - currentChallengeDay} dias restantes`;
        percentLabel.textContent = `${Math.round(percentage)}% concluído`;
    } else if (currentChallengeDay > 90) {
        dayLabel.textContent = `Desafio Concluído!`;
        progressBar.style.width = `100%`;
        daysRemaining.textContent = `0 dias restantes`;
        percentLabel.textContent = `100% finalizado`;
    } else {
        dayLabel.textContent = `Início em breve`;
        progressBar.style.width = `0%`;
        daysRemaining.textContent = `Faltam ${Math.abs(currentChallengeDay - 1)} dias para começar`;
        percentLabel.textContent = `0%`;
    }

    // Métricas Físicas do Dashboard
    document.getElementById('dash-weight-start').textContent = `${db.profile.weightStart.toFixed(1)} kg`;
    document.getElementById('dash-weight-current').textContent = `${(dayData.weightRegistered || db.profile.weightStart).toFixed(1)} kg`;
    document.getElementById('dash-weight-target').textContent = `${db.profile.weightTarget.toFixed(1)} kg`;

    // Widget Água do Dashboard
    document.getElementById('dash-water-text').textContent = `${dayData.waterConsumed} / ${db.profile.waterGoal} ml`;

    // Sequência (streak) de dias com treino + dieta em dia
    document.getElementById('streak-count').textContent = `${calculateStreak()} dias`;

    // Renderizações Específicas
    renderDashboardHabits(dayData);
    renderWorkoutSheet(dayData);
    renderCardioList(dayData);
    renderSleepStatus(dayData);
    renderMealsPage(dayData);
    renderWaterPage(dayData);
    renderHabitsPage(dayData);
    renderAchievements();
}

// --- REGISTRO DE TREINO DO DIA (MUSCULAÇÃO) ---
function ensureWorkoutShape(dayData) {
    if (!dayData.workout) {
        dayData.workout = { activeSheet: "A", log: {} };
    }
    if (!dayData.workout.log) dayData.workout.log = {};
}

window.switchWorkoutSheet = function(letter) {
    const dayData = getActiveDayData();
    ensureWorkoutShape(dayData);
    dayData.workout.activeSheet = letter;
    saveDatabase();
};

window.toggleExerciseDone = function(exerciseId) {
    const dayData = getActiveDayData();
    ensureWorkoutShape(dayData);
    const current = dayData.workout.log[exerciseId] || { done: false, weight: null };
    current.done = !current.done;
    dayData.workout.log[exerciseId] = current;
    saveDatabase();
};

window.updateExerciseWeight = function(exerciseId, value) {
    const dayData = getActiveDayData();
    ensureWorkoutShape(dayData);
    const current = dayData.workout.log[exerciseId] || { done: false, weight: null };
    current.weight = value === "" ? null : parseFloat(value);
    dayData.workout.log[exerciseId] = current;
    saveDatabase();
};

window.finishWorkoutDay = function() {
    const dayData = getActiveDayData();
    dayData.workoutCompleted = true;
    // Sincroniza automaticamente com o hábito "Fiz musculação ou cardio hoje"
    const habitIdx = dayData.habits.findIndex(h => h.id === "workout");
    if (habitIdx > -1) dayData.habits[habitIdx].completed = true;
    saveDatabase();
    alert("Treino do dia registrado como concluído! 💪");
};

window.reopenWorkoutDay = function() {
    const dayData = getActiveDayData();
    dayData.workoutCompleted = false;
    saveDatabase();
};

function renderWorkoutSheet(dayData) {
    const tabsContainer = document.getElementById("workout-tabs");
    const listContainer = document.getElementById("workout-exercises-container");
    const statusContainer = document.getElementById("workout-status-container");
    if (!listContainer) return;

    ensureWorkoutShape(dayData);
    const activeLetter = dayData.workout.activeSheet || "A";
    const sheet = WORKOUT_SHEETS[activeLetter];

    // Tabs
    if (tabsContainer) {
        tabsContainer.innerHTML = "";
        Object.keys(WORKOUT_SHEETS).forEach(letter => {
            const isActive = letter === activeLetter;
            tabsContainer.innerHTML += `
                <button type="button" class="tab-btn ${isActive ? 'active' : ''}" onclick="switchWorkoutSheet('${letter}')">${WORKOUT_SHEETS[letter].label}</button>
            `;
        });
    }

    // Lista de exercícios
    let doneCount = 0;
    listContainer.innerHTML = "";
    sheet.exercises.forEach(ex => {
        const log = dayData.workout.log[ex.id] || { done: false, weight: null };
        if (log.done) doneCount++;
        listContainer.innerHTML += `
            <div class="exercise-item">
                <div class="exercise-info">
                    <strong>${ex.name}</strong>
                    <p class="text-secondary" style="font-size:0.75rem;">${ex.sets} séries x ${ex.reps} reps</p>
                </div>
                <div class="exercise-inputs">
                    <input type="number" step="0.5" min="0" placeholder="kg" value="${log.weight ?? ''}" onchange="updateExerciseWeight('${ex.id}', this.value)">
                    <input type="checkbox" class="checkbox-premium" ${log.done ? 'checked' : ''} onchange="toggleExerciseDone('${ex.id}')" title="Marcar exercício como feito">
                </div>
            </div>
        `;
    });

    // Badge de progresso da ficha
    const badge = document.getElementById("workout-progress-badge");
    if (badge) badge.textContent = `${doneCount}/${sheet.exercises.length} concluídos`;

    // Status de finalização do treino do dia
    if (statusContainer) {
        if (dayData.workoutCompleted) {
            statusContainer.innerHTML = `
                <div class="workout-done-banner">
                    <span><i data-lucide="check-circle" class="text-green"></i> Treino de hoje concluído!</span>
                    <button type="button" class="btn btn-secondary btn-sm" onclick="reopenWorkoutDay()">Reabrir</button>
                </div>
            `;
        } else {
            statusContainer.innerHTML = `
                <button type="button" class="btn btn-primary w-100" onclick="finishWorkoutDay()">
                    <i data-lucide="check-circle"></i> Concluir Treino do Dia
                </button>
            `;
        }
        if (window.lucide) lucide.createIcons();
    }
}

// --- REGISTRO & COMPILADOR DE CARDIO ---
function renderCardioList(dayData) {
    const dashSummary = document.getElementById('dash-cardio-summary');
    if (!dashSummary) return;

    if (dayData.cardios.length === 0) {
        dashSummary.innerHTML = `<p class="text-secondary text-center" style="margin-top:1rem;">Nenhum cardio registrado hoje.</p>`;
        return;
    }

    dashSummary.innerHTML = "";
    dayData.cardios.forEach((cardio, idx) => {
        dashSummary.innerHTML += `
            <div class="cardio-row">
                <div>
                    <strong>${cardio.type}</strong>
                    <p class="text-secondary" style="font-size:0.75rem;">Duração: ${cardio.duration} min</p>
                </div>
                <div style="display:flex; align-items:center; gap:0.75rem;">
                    <strong class="text-green">${cardio.distance.toFixed(2)} km</strong>
                    <button type="button" class="btn btn-danger btn-sm" onclick="deleteCardio(${idx})" title="Remover" style="padding:0.35rem 0.6rem;"><i data-lucide="trash-2" style="width:14px;height:14px;"></i></button>
                </div>
            </div>
        `;
    });
    if (window.lucide) lucide.createIcons();
}

window.deleteCardio = function(idx) {
    const dayData = getActiveDayData();
    dayData.cardios.splice(idx, 1);
    saveDatabase();
};

// --- REGISTRO & COMPILADOR DE SONO ---
function renderSleepStatus(dayData) {
    const dashSleep = document.getElementById('dash-sleep-summary');
    const sleepDisplay = document.getElementById('sleep-duration-calc');
    
    if (!dashSleep || !sleepDisplay) return;

    if (!dayData.sleep.bedtime || !dayData.sleep.waketime) {
        dashSleep.innerHTML = `<p class="text-secondary text-center" style="margin-top:1rem;">Sem dados para esta noite.</p>`;
        sleepDisplay.textContent = "--h";
        return;
    }

    // Calcula diferença de horas de sono
    const [bHours, bMins] = dayData.sleep.bedtime.split(':').map(Number);
    const [wHours, wMins] = dayData.sleep.waketime.split(':').map(Number);
    
    let bedDate = new Date(2026, 0, 1, bHours, bMins);
    let wakeDate = new Date(2026, 0, 2, wHours, wMins);
    if (wHours > bHours) {
        // Se acordou no mesmo dia
        wakeDate = new Date(2026, 0, 1, wHours, wMins);
    }
    
    let diffMs = wakeDate - bedDate;
    if (diffMs < 0) diffMs += 24 * 60 * 60 * 1000; // Correção vira-noite
    const totalHours = (diffMs / (1000 * 60 * 60)).toFixed(1);

    dashSleep.innerHTML = `
        <div class="sleep-detail-box">
            <div>
                <p class="text-secondary" style="font-size:0.75rem;">Dormiu: ${dayData.sleep.bedtime} | Acordou: ${dayData.sleep.waketime}</p>
                <strong>Qualidade: ${dayData.sleep.quality}</strong>
            </div>
            <strong class="text-blue">${totalHours} horas</strong>
        </div>
    `;

    sleepDisplay.textContent = `${totalHours}h`;
}

// --- ELEMENTOS DE FORMULÁRIOS ---
function initForms() {
    // Form de Cardio
    document.getElementById('cardio-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const type = document.getElementById('cardio-type').value;
        const duration = parseInt(document.getElementById('cardio-duration').value);
        const distance = parseFloat(document.getElementById('cardio-distance').value);
        
        const dayData = getActiveDayData();
        dayData.cardios.push({ type, duration, distance });
        
        saveDatabase();
        this.reset();
        alert('Atividade aeróbica registrada!');
    });

    // Form de Sono
    document.getElementById('sleep-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const bedtime = document.getElementById('sleep-bedtime').value;
        const waketime = document.getElementById('sleep-waketime').value;
        const quality = document.getElementById('sleep-quality').value;
        
        const dayData = getActiveDayData();
        dayData.sleep = { bedtime, waketime, quality };
        
        saveDatabase();
        alert('Log de sono atualizado!');
    });

    // Form de Configurações
    document.getElementById('settings-profile-form').addEventListener('submit', function(e) {
        e.preventDefault();
        db.profile.name = document.getElementById('set-name').value;
        db.profile.startDate = document.getElementById('set-start-date').value;
        db.profile.waterGoal = parseInt(document.getElementById('set-water-goal').value);
        db.profile.weightStart = parseFloat(document.getElementById('set-weight-start').value);
        db.profile.weightTarget = parseFloat(document.getElementById('set-weight-target').value);
        
        saveDatabase();
        alert('Configurações atualizadas!');
    });

    // Form de Evolução
    document.getElementById('evolution-form').addEventListener('submit', function(e) {
        e.preventDefault();
        const weight = parseFloat(document.getElementById('evo-weight').value);
        
        const dayData = getActiveDayData();
        dayData.weightRegistered = weight;
        
        saveDatabase();
        alert('Peso atualizado com sucesso para este dia!');
    });
}

function bindSettingsFields() {
    document.getElementById('set-name').value = db.profile.name;
    document.getElementById('set-start-date').value = db.profile.startDate;
    document.getElementById('set-water-goal').value = db.profile.waterGoal;
    document.getElementById('set-weight-start').value = db.profile.weightStart;
    document.getElementById('set-weight-target').value = db.profile.weightTarget;
}

// --- HIDRATAÇÃO ---
function renderWaterPage(dayData) {
    const percent = Math.min((dayData.waterConsumed / db.profile.waterGoal) * 100, 100);
    document.getElementById('water-page-percent').textContent = `${Math.round(percent)}%`;
    document.getElementById('water-page-sub').textContent = `${dayData.waterConsumed} / ${db.profile.waterGoal} ml`;
    
    const circle = document.getElementById('water-progress-circle');
    const radius = circle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    circle.style.strokeDashoffset = circumference - (percent / 100) * circumference;
}

window.quickAddWater = function(amount) {
    const dayData = getActiveDayData();
    dayData.waterConsumed += amount;
    saveDatabase();
};

window.resetWaterProgress = function() {
    const dayData = getActiveDayData();
    dayData.waterConsumed = 0;
    saveDatabase();
};

// --- ALIMENTAÇÃO ---
function renderMealsPage(dayData) {
    const container = document.getElementById('meals-list-container');
    if(!container) return;
    container.innerHTML = '';
    dayData.meals.forEach((meal, idx) => {
        container.innerHTML += `
            <div class="meal-row">
                <div>
                    <strong>${meal.name}</strong>
                </div>
                <input type="checkbox" class="checkbox-premium" ${meal.completed ? 'checked' : ''} onchange="toggleMeal(${idx})">
            </div>
        `;
    });
}

window.toggleMeal = function(idx) {
    const dayData = getActiveDayData();
    dayData.meals[idx].completed = !dayData.meals[idx].completed;
    saveDatabase();
};

// --- HÁBITOS ---
function renderDashboardHabits(dayData) {
    const dashHabits = document.getElementById('dash-habits-container');
    if(!dashHabits) return;
    dashHabits.innerHTML = '';
    dayData.habits.forEach((habit, idx) => {
        dashHabits.innerHTML += `
            <div class="habit-row">
                <span class="habit-info-label" style="${habit.completed ? 'text-decoration: line-through; opacity:0.4;' : ''}">${habit.text}</span>
                <input type="checkbox" class="checkbox-premium" ${habit.completed ? 'checked' : ''} onchange="toggleHabit(${idx})">
            </div>
        `;
    });
}

function renderHabitsPage(dayData) {
    const pageHabits = document.getElementById('habits-list-page');
    if(!pageHabits) return;
    pageHabits.innerHTML = '';
    dayData.habits.forEach((habit, idx) => {
        pageHabits.innerHTML += `
            <div class="habit-row">
                <span class="habit-info-label" style="${habit.completed ? 'text-decoration: line-through; opacity:0.4;' : ''}">${habit.text}</span>
                <input type="checkbox" class="checkbox-premium" ${habit.completed ? 'checked' : ''} onchange="toggleHabit(${idx})">
            </div>
        `;
    });
}

window.toggleHabit = function(idx) {
    const dayData = getActiveDayData();
    dayData.habits[idx].completed = !dayData.habits[idx].completed;
    saveDatabase();
};

// --- RENDERS DE CONQUISTAS ---
function renderAchievements() {
    const container = document.getElementById('achievements-container');
    if(!container) return;
    container.innerHTML = `
        <div class="card card-premium achievement-card unlocked">
            <span class="medal-icon">🔥</span>
            <h4>Primeiro Passo</h4>
            <p>Seu desafio começou!</p>
        </div>
        <div class="card card-premium achievement-card ${Object.values(db.history).some(d => d.waterConsumed >= 3000) ? 'unlocked' : ''}">
            <span class="medal-icon">💧</span>
            <h4>Monstro da Água</h4>
            <p>Bateu 3L de água em algum dia do desafio.</p>
        </div>
    `;
}

// --- GRÁFICOS (CHART.JS) ---
let chartInstance = null;
function initEvolutionChart() {
    const ctx = document.getElementById('weightEvolutionChart');
    if(!ctx) return;
    if(chartInstance) chartInstance.destroy();

    // Filtra pesos registrados nas chaves de histórico
    const dates = Object.keys(db.history).sort();
    const dataWeights = dates.map(d => db.history[d].weightRegistered || null).filter(w => w !== null);
    
    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates.map(d => d.split('-').reverse().slice(0, 2).join('/')), // dd/mm
            datasets: [{
                label: "Evolução do Peso (kg)",
                data: dataWeights,
                borderColor: '#00D26A',
                borderWidth: 2,
                backgroundColor: 'rgba(0, 210, 106, 0.05)',
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { grid: { color: 'rgba(255, 255, 255, 0.02)' } },
                x: { grid: { display: false } }
            }
        }
    });
}

// --- SYSTEM HARD RESET ---
window.hardResetApp = function() {
    if(confirm("ATENÇÃO: Você quer apagar todos os dias salvos, históricos, pesos de evolução e começar o Desafio Fênix totalmente do zero? Esta ação é irreversível!")) {
        localStorage.removeItem('FENIX_SYSTEM_DB');
        db = DEFAULT_SYSTEM_SETTINGS;
        saveDatabase();
        window.location.reload();
    }
};