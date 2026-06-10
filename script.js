const API_URL = 'https://skiagraphical-jaunita-lymphocytic.ngrok-free.dev';

// ============================================================
// SEARCH BOOKS
// ============================================================
async function searchBook() {
    const query = document.getElementById("searchInput").value;
    const resultBox = document.getElementById("resultBox");

    try {
        const response = await fetch(`${API_URL}/search?q=${query}`);
        const data = await response.json();
        resultBox.textContent = JSON.stringify(data, null, 4);
    } catch (error) {
        resultBox.textContent = "❌ Connection Error: Backend not reachable";
    }
}

// ============================================================
// DASHBOARD STATS
// ============================================================
async function loadStats() {
    try {
        const response = await fetch(`${API_URL}/dashboard/stats`);
        const data = await response.json();

        document.getElementById("totalBooks").textContent = data.total_books ?? '-';
        document.getElementById("totalStudents").textContent = data.total_students ?? '-';
        document.getElementById("totalBorrowed").textContent = data.total_borrowed ?? '-';
        document.getElementById("totalFines").textContent = data.total_fines_pkr ?? '-';
        document.getElementById("overdueBooks").textContent = data.overdue_books ?? '-';
        document.getElementById("totalReservations").textContent = data.total_reservations ?? '-';
    } catch (error) {
        console.error("Stats error:", error);
    }
}

// ============================================================
// LOAD BORROWED BOOKS
// ============================================================
async function loadBorrowed() {
    try {
        const response = await fetch(`${API_URL}/dashboard/borrowed`);
        const data = await response.json();

        const tbody = document.getElementById("borrowedTable");
        if (!tbody) return;

        tbody.innerHTML = data.map(row => `
            <tr class="${row.overdue ? 'overdue-row' : ''}">
                <td>${row.reg_no}</td>
                <td>${row.student_name}</td>
                <td>${row.book_id}</td>
                <td>${row.issue_date}</td>
                <td>${row.return_date}</td>
                <td>${row.fine_due > 0 ? '₨' + row.fine_due : '-'}</td>
                <td>
                    <button onclick="markReturned(${row.transaction_id})">
                        ✅ Return
                    </button>
                    ${row.fine_due > 0 ? `
                    <button onclick="payFine(${row.transaction_id})">
                        💰 Pay Fine
                    </button>` : ''}
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error("Borrowed books error:", error);
    }
}

// ============================================================
// VERIFY QR TOKEN
// ============================================================
async function verifyToken() {
    const token = document.getElementById("tokenInput").value.trim().toUpperCase();
    const resultBox = document.getElementById("verifyResult");

    if (!token) {
        resultBox.textContent = "⚠️ Please enter a token";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/verify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token })
        });

        const data = await response.json();

        if (data.valid) {
            resultBox.innerHTML = `
                ✅ <strong>Valid Token!</strong><br>
                👤 Student: ${data.student}<br>
                📚 Book: ${data.book}<br>
                🔄 Action: ${data.action}<br>
                🕐 Processed: ${data.processed_at}
            `;
            loadStats();
            loadBorrowed();
        } else {
            resultBox.textContent = `❌ ${data.error}`;
        }
    } catch (error) {
        resultBox.textContent = "❌ Connection Error: Could not connect to backend at localhost:5000";
    }
}

// ============================================================
// MARK BOOK AS RETURNED
// ============================================================
async function markReturned(transactionId) {
    try {
        const response = await fetch(`${API_URL}/dashboard/return/${transactionId}`, {
            method: "POST"
        });
        const data = await response.json();
        alert(`✅ ${data.message}\nFine Due: ₨${data.fine_due}`);
        loadBorrowed();
        loadStats();
    } catch (error) {
        alert("❌ Could not process return");
    }
}

// ============================================================
// PAY FINE
// ============================================================
async function payFine(transactionId) {
    try {
        const response = await fetch(`${API_URL}/dashboard/pay-fine/${transactionId}`, {
            method: "POST"
        });
        const data = await response.json();
        alert(`✅ Fine paid: ₨${data.amount_paid}`);
        loadBorrowed();
        loadStats();
    } catch (error) {
        alert("❌ Could not process fine payment");
    }
}

// ============================================================
// LOAD RESERVATIONS
// ============================================================
async function loadReservations() {
    try {
        const response = await fetch(`${API_URL}/dashboard/reservations`);
        const data = await response.json();

        const tbody = document.getElementById("reservationsTable");
        if (!tbody) return;

        tbody.innerHTML = data.map(row => `
            <tr>
                <td>${row.reg_no}</td>
                <td>${row.student_name}</td>
                <td>${row.book_id}</td>
                <td>${row.reservation_date}</td>
                <td>${row.status}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error("Reservations error:", error);
    }
}

// ============================================================
// SEARCH STUDENT
// ============================================================
async function searchStudent() {
    const regNo = document.getElementById("studentSearch").value.trim();
    const resultBox = document.getElementById("studentResult");

    if (!regNo) {
        resultBox.textContent = "⚠️ Please enter a reg no";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/dashboard/student/${regNo}`);
        const data = await response.json();

        if (data.error) {
            resultBox.textContent = `❌ ${data.error}`;
            return;
        }

        resultBox.innerHTML = `
            👤 <strong>${data.student_name}</strong> 
            (${data.department} - Semester ${data.semester})<br>
            📞 ${data.phone} | 📧 ${data.email}<br>
            📚 Borrowed Books: ${data.borrowed_books.length}<br>
            💰 Total Fine: ₨${data.total_fine}
        `;
    } catch (error) {
        resultBox.textContent = "❌ Connection Error";
    }
}

// ============================================================
// AUTO LOAD ON PAGE START
// ============================================================
window.onload = function () {
    loadStats();
    loadBorrowed();
    loadReservations();
};