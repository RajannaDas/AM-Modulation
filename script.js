// Chart Configuration and Logic for AM Toolbox

// State Variables
let params = {
    Ac: 5,
    fc: 100,
    Am: 2.5,
    fm: 10
};

// Global Chart Instances
let messageChartInst = null;
let carrierChartInst = null;
let amChartInst = null;

// Time array for plotting
const numPoints = 1000;
const duration = 0.1; // 0.1 seconds
let timeArray = [];
for (let i = 0; i < numPoints; i++) {
    timeArray.push((i * duration) / numPoints);
}

// Chart Style configuration
Chart.defaults.color = '#a0a0b0';
Chart.defaults.font.family = "'Inter', sans-serif";

const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    elements: {
        point: { radius: 0 },
        line: { borderWidth: 2, tension: 0.4 }
    },
    scales: {
        x: { display: false },
        y: { grid: { color: 'rgba(255,255,255,0.05)' } }
    },
    plugins: {
        legend: {
            display: true,
            position: 'top',
            labels: { color: '#ffffff' }
        }
    }
};

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    initCharts();
    updateCalculations();
    setupEventListeners();
});

function initCharts() {
    const ctxMsg = document.getElementById('messageChart').getContext('2d');
    const ctxCar = document.getElementById('carrierChart').getContext('2d');
    const ctxAm = document.getElementById('amChart').getContext('2d');

    const msgData = generateMessageSignal();
    const carData = generateCarrierSignal();
    const amData = generateAMSignal();

    messageChartInst = new Chart(ctxMsg, {
        type: 'line',
        data: {
            labels: timeArray,
            datasets: [{
                label: 'Message Signal m(t)',
                data: msgData,
                borderColor: '#00f3ff',
                backgroundColor: 'rgba(0, 243, 255, 0.1)',
                fill: true
            }]
        },
        options: { ...commonOptions, scales: { ...commonOptions.scales, y: { suggestedMin: -15, suggestedMax: 15 } } }
    });

    carrierChartInst = new Chart(ctxCar, {
        type: 'line',
        data: {
            labels: timeArray,
            datasets: [{
                label: 'Carrier Signal c(t)',
                data: carData,
                borderColor: '#a0a0b0',
                borderWidth: 1
            }]
        },
        options: { ...commonOptions, scales: { ...commonOptions.scales, y: { suggestedMin: -15, suggestedMax: 15 } } }
    });

    amChartInst = new Chart(ctxAm, {
        type: 'line',
        data: {
            labels: timeArray,
            datasets: [
                {
                    label: 'AM Signal s(t)',
                    data: amData,
                    borderColor: '#bc13fe',
                    borderWidth: 2
                },
                {
                    label: 'Envelope',
                    data: generateEnvelope(true),
                    borderColor: 'rgba(0, 243, 255, 0.5)',
                    borderWidth: 1,
                    borderDash: [5, 5]
                },
                {
                    label: '-Envelope',
                    data: generateEnvelope(false),
                    borderColor: 'rgba(0, 243, 255, 0.5)',
                    borderWidth: 1,
                    borderDash: [5, 5]
                }
            ]
        },
        options: { ...commonOptions, scales: { ...commonOptions.scales, y: { suggestedMin: -25, suggestedMax: 25 } } }
    });
}

function generateMessageSignal() {
    return timeArray.map(t => params.Am * Math.cos(2 * Math.PI * params.fm * t));
}

function generateCarrierSignal() {
    return timeArray.map(t => params.Ac * Math.cos(2 * Math.PI * params.fc * t));
}

function generateAMSignal() {
    return timeArray.map(t => {
        const m_t = params.Am * Math.cos(2 * Math.PI * params.fm * t);
        return (params.Ac + m_t) * Math.cos(2 * Math.PI * params.fc * t);
    });
}

function generateEnvelope(positive) {
    return timeArray.map(t => {
        const env = params.Ac + params.Am * Math.cos(2 * Math.PI * params.fm * t);
        return positive ? env : -env;
    });
}

function updateCalculations() {
    // Math
    const mu = params.Am / params.Ac;
    const bw = 2 * params.fm;
    const Pc = Math.pow(params.Ac, 2) / 2; // Assuming R=1
    const Psb = (Pc * Math.pow(mu, 2)) / 2; // Power of both sidebands together
    const Pt = Pc + Psb;

    // DOM Updates
    document.getElementById('calc-mu').textContent = mu.toFixed(2);
    document.getElementById('calc-bw').textContent = bw.toFixed(0);
    document.getElementById('calc-pc').textContent = Pc.toFixed(2);
    document.getElementById('calc-psb').textContent = Psb.toFixed(2);
    document.getElementById('calc-pt').textContent = Pt.toFixed(2);

    // Overmodulation Check
    const warningEl = document.getElementById('overmod-warning');
    if (mu > 1.0) {
        warningEl.classList.remove('hidden');
        document.getElementById('calc-mu').style.color = 'var(--warning-color)';
    } else {
        warningEl.classList.add('hidden');
        document.getElementById('calc-mu').style.color = 'var(--accent-blue)';
    }
}

function updateAll() {
    updateCalculations();
    
    messageChartInst.data.datasets[0].data = generateMessageSignal();
    messageChartInst.update();

    carrierChartInst.data.datasets[0].data = generateCarrierSignal();
    carrierChartInst.update();

    amChartInst.data.datasets[0].data = generateAMSignal();
    amChartInst.data.datasets[1].data = generateEnvelope(true);
    amChartInst.data.datasets[2].data = generateEnvelope(false);
    amChartInst.update();
}

function setupEventListeners() {
    const inputs = ['carrier-amp', 'carrier-freq', 'msg-amp', 'msg-freq'];
    const paramMap = {
        'carrier-amp': 'Ac',
        'carrier-freq': 'fc',
        'msg-amp': 'Am',
        'msg-freq': 'fm'
    };
    const valDisplays = {
        'carrier-amp': 'ac-val',
        'carrier-freq': 'fc-val',
        'msg-amp': 'am-val',
        'msg-freq': 'fm-val'
    };

    inputs.forEach(id => {
        const el = document.getElementById(id);
        el.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            params[paramMap[id]] = val;
            document.getElementById(valDisplays[id]).textContent = val;
            updateAll();
        });
    });

    // Chatbot AI
    document.getElementById('ai-send-btn').addEventListener('click', handleChat);
    document.getElementById('ai-input').addEventListener('keypress', (e) => {
        if(e.key === 'Enter') handleChat();
    });

    // Voice Simulator
    document.getElementById('start-voice-btn').addEventListener('click', startVoiceAM);
    document.getElementById('stop-voice-btn').addEventListener('click', stopVoiceAM);
}

// ==========================================
// AI Theory Tutor Logic
// ==========================================
const knowledgeBase = [
    { keys: ["what is", "amplitude modulation", "definition"], ans: "Amplitude Modulation (AM) is a modulation technique used in electronic communication, most commonly for transmitting messages with a radio carrier wave. In AM, the amplitude of the carrier wave is varied in proportion to that of the message signal." },
    { keys: ["modulation index", "mu"], ans: "The modulation index (μ) is the ratio of the amplitude of the message signal ($A_m$) to the amplitude of the carrier signal ($A_c$). So, $\\mu = A_m / A_c$. It determines the extent of modulation." },
    { keys: ["overmodulation", "greater than 1", "> 1"], ans: "Overmodulation occurs when the modulation index $\\mu > 1$ (i.e., $A_m > A_c$). It causes phase reversal and envelope distortion, making it impossible to recover the original message signal without complex synchronous detectors." },
    { keys: ["bandwidth", "bw"], ans: "The Bandwidth of an AM signal is exactly twice the frequency of the modulating (message) signal. BW = $2 \\times f_m$. It includes the Upper Sideband (USB) and Lower Sideband (LSB)." },
    { keys: ["power", "carrier power", "sideband power", "total power"], ans: "Total AM Power ($P_t$) = Carrier Power ($P_c$) + Sideband Power ($P_{sb}$). The formula is $P_t = P_c(1 + \\mu^2/2)$. Only the sidebands carry the actual information, making AM relatively power inefficient compared to other techniques." },
    { keys: ["demodulation", "envelope detector", "recover"], ans: "AM signals are typically demodulated using an Envelope Detector (a simple diode and RC circuit). This works perfectly as long as $\\mu \\le 1$. If overmodulation occurs, synchronous detection is required." },
    { keys: ["hi", "hello", "hey"], ans: "Hello there! I am your AI lab assistant. You can ask me about AM formulas, bandwidth, overmodulation, or general theory." }
];

function handleChat() {
    const inputEl = document.getElementById('ai-input');
    const msg = inputEl.value.trim();
    if (!msg) return;

    appendMessage('user', msg);
    inputEl.value = '';

    // Simple delay for AI typing effect
    setTimeout(() => {
        const response = generateAIResponse(msg.toLowerCase());
        appendMessage('ai', response);
    }, 600);
}

function appendMessage(sender, text) {
    const chatBox = document.getElementById('chat-box');
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}`;
    msgDiv.innerHTML = text.replace(/\$(.*?)\$/g, '<i>$1</i>'); // Simple markdown for math italic
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function generateAIResponse(query) {
    for (let item of knowledgeBase) {
        if (item.keys.some(k => query.includes(k))) {
            return item.ans;
        }
    }
    return "I'm not exactly sure about that. Try asking me about 'modulation index', 'overmodulation', 'bandwidth', or 'power calculation'. You can also try simulating different values using the sliders!";
}

// ==========================================
// Voice AM Simulator Logic
// ==========================================
let audioContext;
let micStream;
let oscNode;
let gainNode;
let analyzer;
let animationId;

async function startVoiceAM() {
    try {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Microphone Source
        const source = audioContext.createMediaStreamSource(micStream);
        
        // Carrier Oscillator (say 400Hz, normally AM is kHz/MHz but for audio we use a tone)
        oscNode = audioContext.createOscillator();
        oscNode.type = 'sine';
        oscNode.frequency.value = 400; 

        // Gain Node (This does the modulation)
        gainNode = audioContext.createGain();
        gainNode.gain.value = 0; // Starts at 0, modulated by voice
        
        // Analyzer for visualization
        analyzer = audioContext.createAnalyser();
        analyzer.fftSize = 512;

        // Routing for AM:
        // Normally: AM = (Ac + m(t)) * cos(wc t)
        // Here we just map mic amplitude to gain of the oscillator
        source.connect(gainNode.gain); // m(t) modulates the gain
        oscNode.connect(gainNode);
        gainNode.connect(analyzer);
        gainNode.connect(audioContext.destination); // Play the AM sound

        oscNode.start();

        document.getElementById('start-voice-btn').disabled = true;
        document.getElementById('stop-voice-btn').disabled = false;

        drawVoiceWaveform();
    } catch (err) {
        console.error("Error accessing microphone:", err);
        alert("Please allow microphone access to use the Voice AM Simulator.");
    }
}

function stopVoiceAM() {
    if (micStream) {
        micStream.getTracks().forEach(track => track.stop());
    }
    if (oscNode) oscNode.stop();
    if (audioContext) audioContext.close();
    
    cancelAnimationFrame(animationId);

    const canvas = document.getElementById('voice-canvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    document.getElementById('start-voice-btn').disabled = false;
    document.getElementById('stop-voice-btn').disabled = true;
}

function drawVoiceWaveform() {
    const canvas = document.getElementById('voice-canvas');
    const ctx = canvas.getContext('2d');
    
    // Set actual internal dimensions to match CSS layout
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;

    const bufferLength = analyzer.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    function draw() {
        animationId = requestAnimationFrame(draw);
        analyzer.getByteTimeDomainData(dataArray);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.lineWidth = 2;
        ctx.strokeStyle = '#00f3ff';
        ctx.beginPath();

        const sliceWidth = canvas.width * 1.0 / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
            const v = dataArray[i] / 128.0; // 0 to 2
            const y = v * canvas.height / 2;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
            x += sliceWidth;
        }

        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();
    }
    draw();
}
