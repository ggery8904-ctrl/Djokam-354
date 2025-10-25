// Data DW
const dataDW = [
  {
    nama: "Rehan",
    id: "DW-0123",
    periode: "1–15 Okt 2025",
    gross: 1500000,
    potongan: 150000,
    status: "DIBAYAR",
    trx: "TRX-20251020-0891",
    tanggal: "20 Okt 2025, 14:35"
  },
  {
    nama: "Tika",
    id: "DW-0124",
    periode: "1–15 Okt 2025",
    gross: 1200000,
    potongan: 100000,
    status: "DIBAYAR",
    trx: "TRX-20251020-0892",
    tanggal: "20 Okt 2025, 15:12"
  },
  {
    nama: "Dedi",
    id: "DW-0125",
    periode: "1–15 Okt 2025",
    gross: 1000000,
    potongan: 0,
    status: "BELUM DIBAYAR",
    trx: "TRX-20251021-0893",
    tanggal: "-"
  }
];

// Elements reference
const dwListEl = document.getElementById('dwList');
const detailSection = document.getElementById('detailSection');
const searchInput = document.getElementById('searchInput');
const chatPopup = document.getElementById('chatPopup');
const chatMessages = document.getElementById('chatMessages');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const closeChatBtn = document.getElementById('closeChatBtn');

let currentSelectedId = null;

function formatRupiah(number) {
  return "Rp" + number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function createAvatarIcon() {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" fill="#ff6a00" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.66 0-8 1.34-8 4v2h16v-2c0-2.66-5.34-4-8-4z"/>
    </svg>
  `;
}

function renderDWlist(items) {
  dwListEl.innerHTML = '';

  if(items.length === 0) {
    dwListEl.innerHTML = '<li style="color:#888; font-size:1rem; padding:16px; user-select:none;">Tidak ada data.</li>';
    detailSection.classList.add('hidden');
    return;
  }

  items.forEach((dw) => {
    const li = document.createElement('li');
    li.className = 'dw-item';
    li.setAttribute('tabindex', 0);
    li.setAttribute('role', 'button');
    li.setAttribute('aria-pressed', dw.id === currentSelectedId ? 'true' : 'false');
    if(dw.id === currentSelectedId) {
      li.classList.add('active');
    }

    li.innerHTML = `
      <div class="dw-avatar" aria-hidden="true">${createAvatarIcon()}</div>
      <div class="dw-info">
        <div class="dw-name">${dw.nama}</div>
        <div class="dw-subinfo">${dw.status === 'DIBAYAR' ? `ID ${dw.id}` : dw.periode}</div>
      </div>
      <div class="dw-status ${dw.status === 'DIBAYAR' ? 'status-dibayar' : 'status-belum'}" aria-label="Status pembayaran ${dw.status.toLowerCase()}">
        ${dw.status.replace('_', ' ')}
      </div>
    `;

    li.addEventListener('click', () => {
      selectDW(dw.id);
    });

    li.addEventListener('keypress', e => {
      if(e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectDW(dw.id);
      }
    });

    dwListEl.appendChild(li);
  });
}

function selectDW(id) {
  if(currentSelectedId === id) return; // no change
  currentSelectedId = id;
  const dw = dataDW.find(d => d.id === id);
  renderDWlist(filteredData);
  renderDetail(dw);
}

function renderDetail(dw) {
  if(!dw) {
    detailSection.classList.add('hidden');
    detailSection.innerHTML = '';
    return;
  }

  const grossFormatted = formatRupiah(dw.gross);
  const potonganFormatted = formatRupiah(dw.potongan);

  detailSection.innerHTML = `
    <h3>${dw.nama}</h3>
    <div class="detail-row">
      <div class="detail-label">ID</div>
      <div class="detail-value">${dw.id}</div>
      <div class="detail-value">${dw.periode}</div>
    </div>
    <div class="separator"></div>
    <div class="detail-row">
      <div class="detail-label">Gross</div>
      <div class="rupiah">${grossFormatted}</div>
      <div class="detail-label">Potongan</div>
      <div class="rupiah">${potonganFormatted}</div>
    </div>
    <div class="separator"></div>
    <div class="bukti-transfer" tabindex="0" role="button" aria-label="Lihat bukti transfer nomor ${dw.trx}" id="buktiTransferBtn">
      <div class="bukti-icon" aria-hidden="true">
        <svg xmlns="http://www.w3.org/2000/svg" fill="#ff6a00" width="32" height="32" viewBox="0 0 24 24"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h10l5-5V5a2 2 0 00-2-2zM16 16h-6v-2h6v2zM16 12h-6v-2h6v2z"/></svg>
      </div>
      <div class="bukti-texts">
        <strong>Lihat Bukti Transfer</strong>
        <span>${dw.trx}</span>
        <span>${dw.tanggal}</span>
      </div>
    </div>
    <button class="btn-ai" id="btnHubungiAI" aria-label="Hubungi AI untuk gaji ${dw.nama}">Hubungi AI</button>
  `;
  detailSection.classList.remove('hidden');

  // Bukti transfer click handler
  const buktiBtn = document.getElementById('buktiTransferBtn');
  buktiBtn.addEventListener('click', () => {
    alert(`Nomor TRX: ${dw.trx}`);
  });
  buktiBtn.addEventListener('keypress', e => {
    if(e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      alert(`Nomor TRX: ${dw.trx}`);
    }
  });

  // Hubungi AI button handler
  const btnAI = document.getElementById('btnHubungiAI');
  btnAI.addEventListener('click', () => {
    openChatBot(dw);
  });
}

function filterData(search) {
  const lowerSearch = search.toLowerCase().trim();
  return dataDW.filter(dw => {
    return (
      dw.nama.toLowerCase().includes(lowerSearch) ||
      dw.trx.toLowerCase().includes(lowerSearch)
    );
  });
}

// Initial filtered data is full data
let filteredData = [...dataDW];

// Initial render
renderDWlist(filteredData);

// Search input event
searchInput.addEventListener('input', () => {
  const value = searchInput.value;
  filteredData = filterData(value);
  currentSelectedId = null; // reset selection on search
  renderDWlist(filteredData);
  renderDetail(null);
});

// Chatbot simulation logic
const aiMessages = [
  "Halo! Ini Djokam AI 🤖. Gaji kamu untuk periode ini sudah diverifikasi.",
  "Potongan Rp150.000 digunakan untuk seragam dan transportasi.",
  "Pembayaran dilakukan tanggal 20 Okt 2025 pukul 14:35."
];

function openChatBot(dw) {
  chatPopup.classList.remove('hidden');
  chatMessages.innerHTML = '';
  chatInput.value = '';
  chatInput.focus();

  // Start conversation
  addChatBotMsg(`
    Halo <strong>${dw.nama}</strong>! Saya Djokam AI 🤖.<br>
    Gaji periode <strong>${dw.periode}</strong> sedang saya cek...
  `);

  // Simulate AI responses with delay
  let i = 0;
  const intervalId = setInterval(() => {
    if(i >= aiMessages.length) {
      clearInterval(intervalId);
      return;
    }
    addChatBotMsg(aiMessages[i]);
    i++;
  }, 2200);
}

function addChatBotMsg(message) {
  const msg = document.createElement('div');
  msg.className = 'chat-msg bot';
  msg.innerHTML = message;
  chatMessages.appendChild(msg);
  scrollChatToBottom();
}

function addUserMsg(message) {
  const msg = document.createElement('div');
  msg.className = 'chat-msg user';
  msg.textContent = message;
  chatMessages.appendChild(msg);
  scrollChatToBottom();
}

function scrollChatToBottom() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Close Chat button
closeChatBtn.addEventListener('click', () => {
  chatPopup.classList.add('hidden');
});

// Chat form submit (simulate echo user message and AI reply)
chatForm.addEventListener('submit', e => {
  e.preventDefault();

  const userMsg = chatInput.value.trim();
  if(!userMsg) return;

  addUserMsg(userMsg);
  chatInput.value = '';
  chatInput.focus();

  // Simulate AI reply after delay
  setTimeout(() => {
    let reply = "Maaf, saya hanya bot simulasi dan tidak bisa menjawab pertanyaan lain saat ini.";
    if(userMsg.toLowerCase().includes("potongan")) {
      reply = "Potongan Rp150.000 digunakan untuk seragam dan transportasi.";
    } else if(userMsg.toLowerCase().includes("tanggal") || userMsg.toLowerCase().includes("bayar")) {
      reply = "Pembayaran dilakukan tanggal 20 Okt 2025 pukul 14:35.";
    } else if(userMsg.toLowerCase().includes("gaji")) {
      reply = "Halo! Gaji kamu untuk periode ini sudah diverifikasi.";
    }
    addChatBotMsg(reply);
  }, 1400);
});

// Accessibility: close popup with Escape key
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && !chatPopup.classList.contains('hidden')){
    chatPopup.classList.add('hidden');
  }
});
