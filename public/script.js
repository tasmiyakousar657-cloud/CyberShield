// CyberShield JavaScript
let totalLinks = Number(localStorage.getItem("totalLinks")) || 0;
let totalMessages = Number(localStorage.getItem("totalMessages")) || 0;
let highRiskCount = Number(localStorage.getItem("highRiskCount")) || 0;


// URL SCANNER

function checkURL() {

    let url = document.getElementById("urlInput").value.trim();
    let result = document.getElementById("urlResult");

    if (url === "") {
        result.innerHTML = "Please enter a website link!";
        return;
    }

    totalLinks++;

    let risk = 0;

    if (url.startsWith("http://")) {
        risk += 20;
    }

    if (url.includes("@")) {
        risk += 30;
    }

    if (url.toLowerCase().includes("login") ||
        url.toLowerCase().includes("verify")) {
        risk += 20;
    }

    if (risk >= 40) {

        highRiskCount++;

        result.innerHTML =
            "🚨 HIGH RISK! Risk Score: " + risk + "/100";

    }
    else if (risk >= 20) {

        result.innerHTML =
            "⚠️ SUSPICIOUS! Risk Score: " + risk + "/100";

    }
    else {

        result.innerHTML =
            "✅ LOW RISK! Risk Score: " + risk + "/100";

    }

    updateDashboard();

}


// MESSAGE SCANNER

function checkMessage() {

    let message = document.getElementById("messageInput").value.toLowerCase();

    let result = document.getElementById("messageResult");

    if (message.trim() === "") {
        result.innerHTML = "⚠️ Please enter a message!";
        return;
    }

    totalMessages++;

    let risk = 0;

    let keywords = [
        "urgent",
        "otp",
        "password",
        "click here",
        "send money",
        "digital arrest",
        "police",
        "bank account",
        "won a prize",
        "verify your account"
    ];

    keywords.forEach(function(word) {

        if (message.includes(word)) {
            risk += 20;
        }

    });

    if (risk > 100) {
        risk = 100;
    }

    if (risk >= 60) {

        highRiskCount++;

        result.innerHTML =
            "🚨 HIGH RISK! Score: " + risk + "/100";

    }
    else if (risk >= 20) {

        result.innerHTML =
            "⚠️ SUSPICIOUS! Score: " + risk + "/100";

    }
    else {

        result.innerHTML =
            "✅ LOW RISK! Score: " + risk + "/100";

    }

    updateDashboard();

}


// UPDATE DASHBOARD

function updateDashboard() {

   localStorage.setItem("totalLinks", totalLinks);
localStorage.setItem("totalMessages", totalMessages);
localStorage.setItem("highRiskCount", highRiskCount);

let links = document.getElementById("totalLinks");
let messages = document.getElementById("totalMessages");
let highRisk = document.getElementById("highRisk");

    if (links) {
        links.innerText = totalLinks;
    }

    if (messages) {
        messages.innerText = totalMessages;
    }

    if (highRisk) {
        highRisk.innerText = highRiskCount;
    }

}


// CYBER SAFETY QUIZ

let quizScore = 0;
let answeredQuestions = [];

function checkAnswer(question, answer) {

    if (answeredQuestions.includes(question)) {
        return;
    }

    answeredQuestions.push(question);

    let result = document.getElementById("answer" + question);

    if (answer === "correct") {

        quizScore++;

        result.innerHTML = "✅ Correct Answer!";

    }
    else {

        result.innerHTML =
            "❌ Wrong Answer! Try to be careful next time.";

    }

    document.getElementById("quizScore").innerHTML =
        "Your Score: " + quizScore + "/3";

}


// RESET QUIZ

function resetQuiz() {

    quizScore = 0;
    answeredQuestions = [];

    document.getElementById("quizScore").innerHTML =
        "Your Score: 0/3";

    for (let i = 1; i <= 3; i++) {

        document.getElementById("answer" + i).innerHTML = "";

    }

}


// DAILY CYBER SAFETY TIPS

let tips = [

    "Never share your OTP or password with anyone.",
    "Always use strong and unique passwords.",
    "Avoid clicking suspicious links.",
    "Never download apps from unknown websites.",
    "Enable two-factor authentication.",
    "Avoid using public Wi-Fi for banking.",
    "Always verify unknown job offers.",
    "Never share your personal details with strangers."

];

function showDailyTip() {

    let randomNumber = Math.floor(Math.random() * tips.length);

    document.getElementById("dailyTipText").innerText =
        tips[randomNumber];

}


// CHECKLIST

let safetyChecks = document.querySelectorAll(".safetyCheck");

safetyChecks.forEach(function(check) {

    check.addEventListener("change", function() {

        let completed = document.querySelectorAll(
            ".safetyCheck:checked"
        ).length;

        document.getElementById("checkProgress").innerText =
            "Completed: " + completed + "/5";

        let percentage = (completed / 5) * 100;

        document.getElementById("progressBar").style.width =
            percentage + "%";

    });

});


// BACK TO TOP

function scrollToTop() {

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// CHECK LOGIN STATUS

fetch("/me")
    .then(response => {

        if (!response.ok) {
            throw new Error("Not logged in");
        }

        return response.json();

    })
    .then(user => {

        document.getElementById("loginLink").style.display = "none";

        document.getElementById("logoutLink").style.display = "inline";

    })
    .catch(() => {

        document.getElementById("loginLink").style.display = "inline";

        document.getElementById("logoutLink").style.display = "none";

    });


// LOGOUT

document.getElementById("logoutLink").addEventListener("click", async function(event) {

    event.preventDefault();

    const response = await fetch("/logout", {
        method: "POST"
    });

    const result = await response.json();

    alert(result.message);

    window.location.href = "login.html";

});


// LOAD DAILY TIP

showDailyTip();

console.log("CyberShield JavaScript Loaded Successfully!");