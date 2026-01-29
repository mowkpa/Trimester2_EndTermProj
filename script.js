let transactions = [];
let currentFilter = 'all';
let calcValue = '0';
let pieChart, categoryChart;

const form = document.getElementById('transactionForm');
const transactionList = document.getElementById('transactionList');
const totalBalance = document.getElementById('totalBalance');
const totalIncome = document.getElementById('totalIncome');
const totalExpense = document.getElementById('totalExpense');
const filterButtons = document.querySelectorAll('.filter-btn');

// Initialize charts
const pieCtx = document.getElementById('pieChart').getContext('2d');
const categoryCtx = document.getElementById('categoryChart').getContext('2d');

pieChart = new Chart(pieCtx, {
    type: 'doughnut',
    data: {
        labels: ['Income', 'Expenses'],
        datasets: [{
            data: [0, 0],
            backgroundColor: ['#5EDFFF', '#D65BA1'],
            borderWidth: 0
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                position: 'bottom'
            }
        }
    }
});

categoryChart = new Chart(categoryCtx, {
    type: 'bar',
    data: {
        labels: [],
        datasets: [{
            label: 'Spending',
            data: [],
            backgroundColor: '#FF8ED6',
            borderRadius: 8
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                display: false
            }
        },
        scales: {
            y: {
                beginAtZero: true
            }
        }
    }
});

form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const description = document.getElementById('description').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const type = document.getElementById('type').value;
    const category = document.getElementById('category').value;

    const transaction = {
        id: Date.now(),
        description,
        amount,
        type,
        category,
        date: new Date().toLocaleDateString()
    };

    transactions.unshift(transaction);
    form.reset();
    updateUI();
});

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTransactions();
    });
});

function updateUI() {
    calculateTotals();
    renderTransactions();
    updateCharts();
}

function calculateTotals() {
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const balance = income - expense;

    totalIncome.textContent = `₹${income.toFixed(2)}`;
    totalExpense.textContent = `₹${expense.toFixed(2)}`;
    totalBalance.textContent = `₹${balance.toFixed(2)}`;
}

function updateCharts() {
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    pieChart.data.datasets[0].data = [income, expense];
    pieChart.update();

    // Category breakdown
    const categoryTotals = {};
    transactions
        .filter(t => t.type === 'expense')
        .forEach(t => {
            categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
        });

    const categories = Object.keys(categoryTotals);
    const amounts = Object.values(categoryTotals);

    categoryChart.data.labels = categories;
    categoryChart.data.datasets[0].data = amounts;
    categoryChart.update();
}

function renderTransactions() {
    const filtered = transactions.filter(t => 
        currentFilter === 'all' || t.type === currentFilter
    );

    if (filtered.length === 0) {
        transactionList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <div>No ${currentFilter === 'all' ? '' : currentFilter} transactions yet.</div>
            </div>
        `;
        return;
    }

    transactionList.innerHTML = filtered.map(t => `
        <li class="transaction-item ${t.type}">
            <div class="transaction-details">
                <div class="transaction-description">${t.description}</div>
                <div class="transaction-category">${t.category} • ${t.date}</div>
            </div>
            <div class="transaction-amount">
                ${t.type === 'income' ? '+' : '-'}₹${t.amount.toFixed(2)}
            </div>
            <button class="delete-btn" onclick="deleteTransaction(${t.id})">Delete</button>
        </li>
    `).join('');
}

function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    updateUI();
}

// Calculator functions
function openCalculator() {
    document.getElementById('calculatorModal').classList.add('active');
}

function closeCalculator() {
    document.getElementById('calculatorModal').classList.remove('active');
}

function appendCalc(value) {
    if (calcValue === '0' && value !== '.') {
        calcValue = value;
    } else {
        calcValue += value;
    }
    document.getElementById('calcDisplay').textContent = calcValue;
}

function clearCalc() {
    calcValue = '0';
    document.getElementById('calcDisplay').textContent = calcValue;
}

function deleteLastCalc() {
    calcValue = calcValue.slice(0, -1) || '0';
    document.getElementById('calcDisplay').textContent = calcValue;
}

function calculateResult() {
    try {
        const result = eval(calcValue);
        calcValue = result.toString();
        document.getElementById('calcDisplay').textContent = calcValue;
    } catch (error) {
        calcValue = 'Error';
        document.getElementById('calcDisplay').textContent = calcValue;
        setTimeout(() => {
            calcValue = '0';
            document.getElementById('calcDisplay').textContent = calcValue;
        }, 1500);
    }
}

// Close modal when clicking outside
document.getElementById('calculatorModal').addEventListener('click', (e) => {
    if (e.target.id === 'calculatorModal') {
        closeCalculator();
    }
});

updateUI();