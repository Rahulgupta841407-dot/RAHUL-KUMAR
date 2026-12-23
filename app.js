// Yogi Pay — Application Logic (Interactive UPI Demo Simulator)

// =========================================================================
    // YOGI PAY — State & Seed Data (Demo Simulation Only)
    // =========================================================================
    const STORAGE_KEY = 'yogi_pay_state_v1';
    const GOLD_RATE_PER_G = 7850;

    function createDefaultState() {
      return {
        upiPin: '1234',
        soundEnabled: true,
        walletBalance: 1250,
        goldGrams: 0.1274,
        primaryBankId: 'sbi',
        banks: [
          { id: 'sbi', name: 'State Bank of India', last4: '4821', ifsc: 'SBIN0000152', balance: 48250, color: 'from-blue-600 to-indigo-700', branch: 'Patna Main' },
          { id: 'hdfc', name: 'HDFC Bank', last4: '9034', ifsc: 'HDFC0000231', balance: 21400, color: 'from-slate-700 to-slate-900', branch: 'Boring Road' }
        ],
        contacts: [
          { id: 'c1', name: 'Rahul', full: 'Rahul Sharma', phone: '9876501122', upi: 'rahul.s@yogipay', bg: 'bg-sky-100 text-sky-700' },
          { id: 'c2', name: 'Priya', full: 'Priya Verma', phone: '9876503344', upi: 'priya.v@okhdfc', bg: 'bg-pink-100 text-pink-700' },
          { id: 'c3', name: 'Aman', full: 'Aman Singh', phone: '9876505566', upi: 'aman99@ybl', bg: 'bg-emerald-100 text-emerald-700' },
          { id: 'c4', name: 'Neha', full: 'Neha Kumari', phone: '9876507788', upi: 'neha.k@ibl', bg: 'bg-amber-100 text-amber-700' },
          { id: 'c5', name: 'Vikash', full: 'Vikash Patel', phone: '9876509900', upi: 'vikash@yogipay', bg: 'bg-purple-100 text-purple-700' }
        ],
        stores: [
          { id: 's1', name: 'Patna Chai Point', cat: 'Food', upi: 'chaipoint@yogipay', dist: '0.4 km', offer: '₹10 cashback', defaultAmt: 60 },
          { id: 's2', name: 'Fresh Mart Superstore', cat: 'Grocery', upi: 'freshmart@ybl', dist: '0.9 km', offer: '5% off on UPI', defaultAmt: 420 },
          { id: 's3', name: 'Apollo Pharmacy', cat: 'Pharmacy', upi: 'apollo.patna@okaxis', dist: '1.2 km', offer: 'Instant receipt', defaultAmt: 265 },
          { id: 's4', name: 'IndianOil Fuel Station', cat: 'Fuel', upi: 'indianoil.br@yogipay', dist: '1.8 km', offer: 'Zero surcharge', defaultAmt: 500 },
          { id: 's5', name: 'Bansi Vihar Sweets', cat: 'Food', upi: 'bansivihar@ybl', dist: '2.1 km', offer: '₹25 scratch card', defaultAmt: 340 }
        ],
        transactions: [
          { id: 'TXN904182', title: 'Priya Verma', sub: 'priya.v@okhdfc', amount: 1500, type: 'credit', category: 'Transfer', bank: 'SBI ••4821', time: 'Today, 10:15 AM', status: 'SUCCESS' },
          { id: 'TXN904145', title: 'Patna Chai Point', sub: 'chaipoint@yogipay', amount: 60, type: 'debit', category: 'Merchant', bank: 'Yogi Wallet', time: 'Yesterday, 6:40 PM', status: 'SUCCESS' },
          { id: 'TXN904098', title: 'SBPDCL Electricity', sub: 'Consumer #44120987', amount: 1480, type: 'debit', category: 'Bill', bank: 'SBI ••4821', time: '21 Dec, 11:20 AM', status: 'SUCCESS' },
          { id: 'TXN904021', title: 'Cashback Reward', sub: 'Scratch Card Bonus', amount: 25, type: 'credit', category: 'Reward', bank: 'Yogi Wallet', time: '19 Dec, 4:05 PM', status: 'SUCCESS' }
        ],
        scratchCards: [
          { id: 'sc1', title: 'Welcome Bonus', amount: 35, scratched: false },
          { id: 'sc2', title: 'Bill Pay Reward', amount: 50, scratched: false },
          { id: 'sc3', title: 'UPI Streak Card', amount: 25, scratched: true }
        ],
        notifications: [
          { id: 'n1', title: '₹1,500 Received', body: 'Priya Verma sent you ₹1,500 via UPI.', time: 'Today, 10:15 AM', read: false },
          { id: 'n2', title: '2 Unscratched Cards', body: 'Open Rewards tab to claim up to ₹85 cashback!', time: 'Yesterday', read: false }
        ]
      };
    }

    let state = loadState();
    let currentTab = 'home';
    let currentStoreCat = 'All';
    let currentHistFilter = 'All';
    let bannerIdx = 0;

    const BANNERS = [
      { title: 'Pay Bills & Win Cashback', sub: 'Scratch cards on every payment over ₹50 in this demo.', btn: 'Pay Now', action: () => openBillModal('electricity') },
      { title: 'Instant Zero-Fee UPI', sub: 'Send money to mobile numbers, banks, or QR codes.', btn: 'Send Money', action: () => openSendModal('mobile') },
      { title: 'Start with ₹100 Digital Gold', sub: 'Build your demo gold vault right inside Yogi Pay.', btn: 'Buy Gold', action: () => switchTab('stores') }
    ];

    const BILL_CONFIG = {
      mobile: {
        title: 'Mobile Recharge',
        label: 'Mobile Number',
        placeholder: '10-digit mobile number',
        providers: ['Jio Prepaid', 'Airtel Prepaid', 'Vi Prepaid', 'BSNL'],
        plans: [
          { amt: 239, desc: '1.5 GB/day • 28 Days • Unlimited Calls' },
          { amt: 299, desc: '2 GB/day • 28 Days • Unlimited 5G' },
          { amt: 666, desc: '1.5 GB/day • 84 Days • Best Value' },
          { amt: 719, desc: '2 GB/day • 84 Days • Unlimited 5G' }
        ]
      },
      electricity: { title: 'Electricity Bill', label: 'Consumer ID', placeholder: 'e.g. 44120987', providers: ['SBPDCL (South Bihar)', 'NBPDCL (North Bihar)', 'Tata Power', 'BSES Rajdhani'], defaultAmt: 1240 },
      dth: { title: 'DTH Recharge', label: 'Subscriber ID', placeholder: 'e.g. 301928374', providers: ['Tata Play', 'Airtel Digital TV', 'Dish TV', 'Sun Direct'], defaultAmt: 350 },
      fastag: { title: 'FASTag Recharge', label: 'Vehicle Number', placeholder: 'e.g. BR01AB1234', providers: ['ICICI FASTag', 'SBI FASTag', 'HDFC FASTag', 'Airtel FASTag'], defaultAmt: 500 },
      creditcard: { title: 'Credit Card Bill', label: 'Last 4 Digits of Card', placeholder: 'e.g. 5542', providers: ['HDFC Credit Card', 'SBI Card', 'ICICI Credit Card', 'Axis Bank Card'], defaultAmt: 4500 },
      broadband: { title: 'Broadband / Wi-Fi', label: 'Account / Landline ID', placeholder: 'e.g. JIOF99201', providers: ['JioFiber', 'Airtel Xstream', 'BSNL Bharat Fiber', 'ACT Fibernet'], defaultAmt: 799 },
      gas: { title: 'Book LPG Cylinder', label: 'Registered Mobile / LPG ID', placeholder: 'e.g. 9876543210', providers: ['Indane Gas', 'HP Gas', 'Bharat Gas'], defaultAmt: 942 },
      water: { title: 'Water Bill', label: 'Connection Number', placeholder: 'e.g. WTR77210', providers: ['Patna Municipal Water', 'State Jal Board', 'City Water Supply'], defaultAmt: 320 }
    };

    const COUPONS = [
      { code: 'YOGI50', title: 'Flat ₹50 Cashback', desc: 'On electricity bill payment above ₹1,000' },
      { code: 'RECHARGE20', title: '₹20 Off Recharge', desc: 'Valid on mobile recharges of ₹299 or more' },
      { code: 'GOLD10', title: 'Extra 1% Gold', desc: 'On Digital Gold purchases above ₹500' }
    ];

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.banks) && parsed.banks.length > 0) return parsed;
        }
      } catch (e) {}
      return createDefaultState();
    }

    function saveState() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
    }

    function formatINR(num) {
      const n = Number(num) || 0;
      return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });
    }

    function getPrimaryBank() {
      return state.banks.find(b => b.id === state.primaryBankId) || state.banks[0];
    }

    function nowLabel() {
      const d = new Date();
      return 'Today, ' + d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
    }

    function genTxnId() {
      return 'TXN' + Math.floor(100000 + Math.random() * 899999);
    }

    // Subtle synthesized chime using Web Audio API
    function playChime(type = 'success') {
      if (!state.soundEnabled) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;
        const freqs = type === 'success' ? [587.33, 880, 1174.66] : [300, 220];
        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type === 'success' ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(f, now + idx * 0.08);
          gain.gain.setValueAtTime(0.001, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.08 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.3);
        });
      } catch (e) {}
    }

    function fireConfetti() {
      if (typeof confetti === 'function') {
        confetti({ particleCount: 55, spread: 60, origin: { y: 0.65 }, colors: ['#5f259f', '#7b3fe4', '#10b981', '#f59e0b'] });
      }
    }

    let toastTimer = null;
    function showToast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.classList.remove('opacity-0', 'translate-y-3');
      el.classList.add('opacity-100', 'translate-y-0');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        el.classList.add('opacity-0', 'translate-y-3');
        el.classList.remove('opacity-100', 'translate-y-0');
      }, 2400);
    }

    function copyText(text, label = 'Copied!') {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(label)).catch(() => fallbackCopy(text, label));
      } else {
        fallbackCopy(text, label);
      }
    }
    function fallbackCopy(text, label) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showToast(label); } catch (e) { showToast('Copy unavailable'); }
      document.body.removeChild(ta);
    }

    // Modal helper
    function openModal(html) {
      const root = document.getElementById('modalRoot');
      const card = document.getElementById('modalCard');
      card.innerHTML = html;
      root.classList.remove('hidden');
      if (window.lucide) lucide.createIcons();
    }

    function closeModal() {
      document.getElementById('modalRoot').classList.add('hidden');
      document.getElementById('modalCard').innerHTML = '';
    }

    // =========================================================================
    // Rendering Functions
    // =========================================================================
    function renderAll() {
      const primary = getPrimaryBank();
      document.getElementById('homePrimaryBank').textContent = `${primary.name.split(' ')[0]} ••${primary.last4}`;
      document.getElementById('homeWalletAmt').textContent = formatINR(state.walletBalance);
      const unscratched = state.scratchCards.filter(c => !c.scratched).length;
      document.getElementById('homeRewardCount').textContent = unscratched === 1 ? '1 new card' : `${unscratched} new cards`;

      // Notification badge
      const unread = state.notifications.filter(n => !n.read).length;
      const badge = document.getElementById('notifBadge');
      if (unread > 0) {
        badge.textContent = unread;
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }

      // Sound icon
      const soundIcon = document.getElementById('soundIcon');
      if (soundIcon) {
        soundIcon.setAttribute('data-lucide', state.soundEnabled ? 'volume-2' : 'volume-x');
      }

      // Gold
      document.getElementById('goldGrams').textContent = state.goldGrams.toFixed(4);
      document.getElementById('goldValue').textContent = formatINR(state.goldGrams * GOLD_RATE_PER_G);

      renderQuickContacts();
      renderHomeRecentTxns();
      renderStores();
      renderRewards();
      renderHistory();
      renderProfileBanks();
      renderDesktopSidebar();
      if (window.lucide) lucide.createIcons();
    }

    function renderQuickContacts() {
      const row = document.getElementById('quickContactsRow');
      row.innerHTML = state.contacts.map(c => `
        <button type="button" data-contact-id="${c.id}" class="flex flex-col items-center gap-1 shrink-0 w-14 group">
          <div class="w-11 h-11 rounded-full ${c.bg} font-bold text-sm flex items-center justify-center group-hover:scale-105 transition ring-2 ring-transparent group-hover:ring-yogi-300">
            ${c.name.slice(0, 1)}
          </div>
          <span class="text-[11px] font-medium text-slate-700 truncate w-full text-center">${c.name}</span>
        </button>
      `).join('');
      row.querySelectorAll('[data-contact-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          const c = state.contacts.find(x => x.id === btn.dataset.contactId);
          if (c) openSendModal('mobile', { name: c.full, to: c.phone, upi: c.upi });
        });
      });
    }

    function txnRowHtml(t) {
      const isCredit = t.type === 'credit';
      const icon = isCredit ? 'arrow-down-left' : (t.category === 'Bill' ? 'receipt' : 'arrow-up-right');
      const iconBg = isCredit ? 'bg-emerald-100 text-emerald-700' : 'bg-yogi-50 text-yogi-700';
      return `
        <button type="button" data-txn-id="${t.id}" class="w-full py-2.5 px-3 flex items-center justify-between gap-2.5 hover:bg-slate-50 transition text-left">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-9 h-9 rounded-xl ${iconBg} flex items-center justify-center shrink-0">
              <i data-lucide="${icon}" class="w-4 h-4"></i>
            </div>
            <div class="min-w-0">
              <p class="text-xs font-bold text-slate-800 truncate">${escapeHtml(t.title)}</p>
              <p class="text-[10px] text-slate-500 truncate">${escapeHtml(t.time)} • ${escapeHtml(t.bank)}</p>
            </div>
          </div>
          <div class="text-right shrink-0">
            <p class="text-xs font-extrabold ${isCredit ? 'text-emerald-600' : 'text-slate-900'}">${isCredit ? '+' : '-'}${formatINR(t.amount)}</p>
            <p class="text-[9px] font-semibold text-slate-400 uppercase">${escapeHtml(t.category)}</p>
          </div>
        </button>
      `;
    }

    function renderHomeRecentTxns() {
      const el = document.getElementById('homeRecentTxns');
      const slice = state.transactions.slice(0, 4);
      el.innerHTML = slice.length ? slice.map(txnRowHtml).join('') : `<p class="text-xs text-slate-400 text-center py-4">No transactions yet.</p>`;
      el.querySelectorAll('[data-txn-id]').forEach(btn => {
        btn.addEventListener('click', () => openReceiptModal(btn.dataset.txnId));
      });
    }

    function renderHistory() {
      const q = (document.getElementById('historySearch').value || '').trim().toLowerCase();
      const list = state.transactions.filter(t => {
        const matchFilter =
          currentHistFilter === 'All' ||
          t.type === currentHistFilter ||
          t.category === currentHistFilter;
        const matchQ = !q ||
          t.title.toLowerCase().includes(q) ||
          t.sub.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q);
        return matchFilter && matchQ;
      });
      const el = document.getElementById('historyFullList');
      el.innerHTML = list.length
        ? list.map(txnRowHtml).join('')
        : `<p class="text-xs text-slate-400 text-center py-8">No matching transactions found.</p>`;
      el.querySelectorAll('[data-txn-id]').forEach(btn => {
        btn.addEventListener('click', () => openReceiptModal(btn.dataset.txnId));
      });
      if (window.lucide) lucide.createIcons();
    }

    function renderStores() {
      const el = document.getElementById('storesList');
      const items = currentStoreCat === 'All' ? state.stores : state.stores.filter(s => s.cat === currentStoreCat);
      el.innerHTML = items.map(s => `
        <div class="p-3 rounded-2xl border border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <p class="text-xs font-bold text-slate-800 truncate">${escapeHtml(s.name)}</p>
            <p class="text-[11px] text-slate-500">${escapeHtml(s.cat)} • ${escapeHtml(s.dist)}</p>
            <span class="inline-block mt-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">${escapeHtml(s.offer)}</span>
          </div>
          <button type="button" data-pay-store="${s.id}" class="shrink-0 bg-yogi-600 hover:bg-yogi-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition">
            Pay
          </button>
        </div>
      `).join('');
      el.querySelectorAll('[data-pay-store]').forEach(btn => {
        btn.addEventListener('click', () => {
          const s = state.stores.find(x => x.id === btn.dataset.payStore);
          if (s) openSendModal('upi', { name: s.name, to: s.upi, amount: s.defaultAmt, category: 'Merchant' });
        });
      });
    }

    function renderRewards() {
      const earned = state.scratchCards.filter(c => c.scratched).reduce((a, b) => a + b.amount, 0);
      document.getElementById('rewardsTotalEarned').textContent = formatINR(earned);

      const grid = document.getElementById('scratchCardsGrid');
      grid.innerHTML = state.scratchCards.map(c => {
        if (c.scratched) {
          return `
            <div class="rounded-2xl p-3.5 h-32 bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 flex flex-col items-center justify-center text-center">
              <i data-lucide="trophy" class="w-6 h-6 text-amber-500 mb-1"></i>
              <p class="text-lg font-extrabold text-emerald-700">${formatINR(c.amount)}</p>
              <p class="text-[10px] font-semibold text-slate-500">${escapeHtml(c.title)}</p>
            </div>
          `;
        }
        return `
          <button type="button" data-scratch-id="${c.id}" class="rounded-2xl p-3.5 h-32 scratch-overlay text-white shadow-md hover:scale-[1.02] transition flex flex-col items-center justify-center text-center">
            <i data-lucide="sparkles" class="w-6 h-6 text-amber-300 mb-1"></i>
            <p class="text-xs font-bold">Tap to Scratch</p>
            <p class="text-[10px] text-purple-200 mt-0.5">${escapeHtml(c.title)}</p>
          </button>
        `;
      }).join('');

      grid.querySelectorAll('[data-scratch-id]').forEach(btn => {
        btn.addEventListener('click', () => scratchCard(btn.dataset.scratchId));
      });

      const cl = document.getElementById('couponsList');
      cl.innerHTML = COUPONS.map(cp => `
        <div class="p-3 rounded-xl border border-dashed border-yogi-300 bg-yogi-50/50 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <p class="text-xs font-bold text-slate-800">${escapeHtml(cp.title)}</p>
            <p class="text-[11px] text-slate-500">${escapeHtml(cp.desc)}</p>
          </div>
          <button type="button" data-copy-code="${cp.code}" class="shrink-0 px-2.5 py-1.5 rounded-lg bg-white border border-yogi-300 text-yogi-700 text-[11px] font-extrabold hover:bg-yogi-600 hover:text-white transition">
            ${cp.code}
          </button>
        </div>
      `).join('');
      cl.querySelectorAll('[data-copy-code]').forEach(btn => {
        btn.addEventListener('click', () => copyText(btn.dataset.copyCode, `Coupon ${btn.dataset.copyCode} copied!`));
      });
    }

    function renderProfileBanks() {
      const el = document.getElementById('profileBanksList');
      el.innerHTML = state.banks.map(b => {
        const isPrimary = b.id === state.primaryBankId;
        return `
          <div class="p-3 rounded-2xl border ${isPrimary ? 'border-yogi-500 bg-yogi-50/40' : 'border-slate-200 bg-white'} flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-10 h-10 rounded-xl bg-gradient-to-br ${b.color} text-white flex items-center justify-center shrink-0">
                <i data-lucide="landmark" class="w-4 h-4"></i>
              </div>
              <div class="min-w-0">
                <p class="text-xs font-bold text-slate-800 truncate">${escapeHtml(b.name)} ••${escapeHtml(b.last4)}</p>
                <p class="text-[10px] text-slate-500">${escapeHtml(b.ifsc)} • ${escapeHtml(b.branch)}</p>
              </div>
            </div>
            ${isPrimary
              ? `<span class="text-[10px] font-bold text-yogi-700 bg-yogi-100 px-2 py-1 rounded-full shrink-0">Primary</span>`
              : `<button type="button" data-set-primary="${b.id}" class="text-[10px] font-bold text-slate-600 hover:text-yogi-700 border border-slate-200 px-2 py-1 rounded-full shrink-0">Set Primary</button>`
            }
          </div>
        `;
      }).join('');
      el.querySelectorAll('[data-set-primary]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.primaryBankId = btn.dataset.setPrimary;
          saveState();
          renderAll();
          showToast('Primary bank updated!');
        });
      });
    }

    function renderDesktopSidebar() {
      const sidePin = document.getElementById('sidePinDisplay');
      if (sidePin) sidePin.textContent = state.upiPin;
      const totalFunds = state.banks.reduce((s, b) => s + b.balance, 0) + state.walletBalance;
      const sideTotal = document.getElementById('sideTotalFunds');
      if (sideTotal) sideTotal.textContent = formatINR(totalFunds);

      const snap = document.getElementById('sideAccountsSnapshot');
      if (!snap) return;
      snap.innerHTML = state.banks.map(b => `
        <div class="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-xl bg-slate-50">
          <span class="font-semibold text-slate-700">${escapeHtml(b.name)} ••${escapeHtml(b.last4)}</span>
          <span class="font-extrabold text-slate-900">${formatINR(b.balance)}</span>
        </div>
      `).join('') + `
        <div class="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-xl bg-blue-50">
          <span class="font-semibold text-blue-800">Yogi Pay Wallet</span>
          <span class="font-extrabold text-blue-900">${formatINR(state.walletBalance)}</span>
        </div>
      `;
    }

    function escapeHtml(str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // =========================================================================
    // Tab Switching
    // =========================================================================
    function switchTab(tab) {
      currentTab = tab;
      document.querySelectorAll('.app-view').forEach(v => v.classList.add('hidden'));
      const target = document.getElementById(`view-${tab}`);
      if (target) target.classList.remove('hidden');

      document.querySelectorAll('.nav-btn').forEach(btn => {
        const active = btn.dataset.tab === tab;
        btn.classList.toggle('text-yogi-600', active);
        btn.classList.toggle('text-slate-500', !active);
        const span = btn.querySelector('span');
        if (span) {
          span.classList.toggle('font-bold', active);
          span.classList.toggle('font-semibold', !active);
        }
      });
      document.getElementById('mainScroll').scrollTop = 0;
      renderAll();
    }

    // =========================================================================
    // Core Payment Engine + UPI PIN Modal
    // =========================================================================
    function openPinModal({ title, subtitle, amountText, onSuccess }) {
      let pin = '';
      openModal(`
        <div class="p-5">
          <div class="flex items-center justify-between mb-3">
            <div>
              <p class="text-[11px] font-bold uppercase tracking-wider text-yogi-600">Yogi Pay Secure PIN</p>
              <h3 class="text-sm font-bold text-slate-900">${escapeHtml(title)}</h3>
            </div>
            <button type="button" id="pinCloseBtn" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <div class="bg-yogi-50 rounded-2xl p-3 flex items-center justify-between mb-4">
            <span class="text-xs text-slate-600">${escapeHtml(subtitle)}</span>
            ${amountText ? `<span class="text-sm font-extrabold text-yogi-800">${escapeHtml(amountText)}</span>` : ''}
          </div>
          <p class="text-center text-xs font-semibold text-slate-600 mb-2">Enter 4-digit Demo UPI PIN</p>
          <div id="pinDots" class="flex justify-center gap-3.5 my-3">
            ${[0,1,2,3].map(() => `<span class="w-4 h-4 rounded-full border-2 border-yogi-600 bg-transparent transition"></span>`).join('')}
          </div>
          <p id="pinError" class="text-center text-[11px] font-semibold text-rose-600 h-4"></p>
          <p class="text-center text-[10px] text-slate-400 mb-3">Demo PIN hint: <strong class="text-slate-600">${escapeHtml(state.upiPin)}</strong></p>
          <div class="grid grid-cols-3 gap-2">
            ${[1,2,3,4,5,6,7,8,9].map(n => `<button type="button" data-digit="${n}" class="h-12 rounded-2xl bg-slate-100 hover:bg-slate-200 font-bold text-lg text-slate-800 transition">${n}</button>`).join('')}
            <button type="button" data-digit="del" class="h-12 rounded-2xl bg-slate-100 hover:bg-slate-200 font-semibold text-sm text-slate-600 flex items-center justify-center"><i data-lucide="delete" class="w-5 h-5"></i></button>
            <button type="button" data-digit="0" class="h-12 rounded-2xl bg-slate-100 hover:bg-slate-200 font-bold text-lg text-slate-800 transition">0</button>
            <button type="button" data-digit="ok" class="h-12 rounded-2xl bg-yogi-600 hover:bg-yogi-700 font-bold text-sm text-white flex items-center justify-center shadow-sm">OK</button>
          </div>
        </div>
      `);

      const dots = document.querySelectorAll('#pinDots span');
      const errEl = document.getElementById('pinError');
      const updateDots = () => {
        dots.forEach((d, idx) => {
          d.classList.toggle('bg-yogi-600', idx < pin.length);
          d.classList.toggle('bg-transparent', idx >= pin.length);
        });
      };

      const submitPin = () => {
        if (pin.length < 4) {
          errEl.textContent = 'Please enter all 4 digits';
          return;
        }
        if (pin === state.upiPin) {
          onSuccess();
        } else {
          playChime('error');
          errEl.textContent = `Incorrect PIN (demo PIN is ${state.upiPin})`;
          const dotsWrap = document.getElementById('pinDots');
          dotsWrap.classList.remove('animate-shake');
          void dotsWrap.offsetWidth;
          dotsWrap.classList.add('animate-shake');
          pin = '';
          updateDots();
        }
      };

      document.getElementById('pinCloseBtn').addEventListener('click', closeModal);
      document.querySelectorAll('[data-digit]').forEach(btn => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.digit;
          errEl.textContent = '';
          if (val === 'del') {
            pin = pin.slice(0, -1);
            updateDots();
          } else if (val === 'ok') {
            submitPin();
          } else if (pin.length < 4) {
            pin += val;
            updateDots();
            if (pin.length === 4) setTimeout(submitPin, 140);
          }
        });
      });
    }

    function executeDebit({ title, sub, amount, category, sourceId, rewardEligible = true }) {
      const amt = Number(amount);
      if (!amt || amt <= 0) {
        showToast('Enter a valid amount');
        return false;
      }
      let bankLabel = '';
      if (sourceId === 'wallet') {
        if (state.walletBalance < amt) {
          showToast('Insufficient Yogi Wallet balance');
          return false;
        }
        state.walletBalance = Number((state.walletBalance - amt).toFixed(2));
        bankLabel = 'Yogi Wallet';
      } else {
        const bank = state.banks.find(b => b.id === sourceId) || getPrimaryBank();
        if (bank.balance < amt) {
          showToast(`Insufficient balance in ${bank.name}`);
          return false;
        }
        bank.balance = Number((bank.balance - amt).toFixed(2));
        bankLabel = `${bank.name.split(' ')[0]} ••${bank.last4}`;
      }

      const txn = {
        id: genTxnId(),
        title,
        sub,
        amount: amt,
        type: 'debit',
        category,
        bank: bankLabel,
        time: nowLabel(),
        status: 'SUCCESS'
      };
      state.transactions.unshift(txn);
      state.notifications.unshift({
        id: 'n' + Date.now(),
        title: `Paid ${formatINR(amt)}`,
        body: `Payment to ${title} via ${bankLabel} succeeded.`,
        time: txn.time,
        read: false
      });

      let earnedCard = null;
      if (rewardEligible && amt >= 50) {
        const rewardAmt = [5, 10, 15, 20, 25, 40][Math.floor(Math.random() * 6)];
        earnedCard = { id: 'sc' + Date.now(), title: `${category} Cashback`, amount: rewardAmt, scratched: false };
        state.scratchCards.unshift(earnedCard);
      }

      saveState();
      playChime('success');
      fireConfetti();
      renderAll();
      openSuccessModal(txn, earnedCard);
      return true;
    }

    function openSuccessModal(txn, earnedCard) {
      openModal(`
        <div class="p-6 text-center">
          <div class="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
            <i data-lucide="check-circle-2" class="w-10 h-10"></i>
          </div>
          <p class="text-xs font-bold uppercase tracking-wider text-emerald-600">Payment Successful</p>
          <h2 class="text-3xl font-extrabold text-slate-900 mt-1">${formatINR(txn.amount)}</h2>
          <p class="text-sm font-semibold text-slate-700 mt-1">Paid to ${escapeHtml(txn.title)}</p>
          <p class="text-xs text-slate-500">${escapeHtml(txn.sub)}</p>

          <div class="mt-4 bg-slate-50 rounded-2xl p-3 text-left text-xs space-y-1.5 border border-slate-100">
            <div class="flex justify-between"><span class="text-slate-500">Transaction ID</span><span class="font-bold text-slate-800">${txn.id}</span></div>
            <div class="flex justify-between"><span class="text-slate-500">Paid via</span><span class="font-bold text-slate-800">${escapeHtml(txn.bank)}</span></div>
            <div class="flex justify-between"><span class="text-slate-500">Time</span><span class="font-medium text-slate-700">${escapeHtml(txn.time)}</span></div>
          </div>

          ${earnedCard ? `
            <button type="button" id="claimCardFromSuccessBtn" class="mt-3 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-fuchsia-600 to-yogi-600 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition">
              <i data-lucide="gift" class="w-4 h-4"></i> You won a Scratch Card! Open Rewards
            </button>
          ` : ''}

          <button type="button" id="doneSuccessBtn" class="mt-3 w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition">
            Done
          </button>
        </div>
      `);
      document.getElementById('doneSuccessBtn').addEventListener('click', closeModal);
      const claimBtn = document.getElementById('claimCardFromSuccessBtn');
      if (claimBtn) {
        claimBtn.addEventListener('click', () => { closeModal(); switchTab('rewards'); });
      }
    }

    // =========================================================================
    // Feature Modals
    // =========================================================================
    function sourceSelectOptions() {
      return state.banks.map(b => `<option value="${b.id}" ${b.id === state.primaryBankId ? 'selected' : ''}>${escapeHtml(b.name)} ••${b.last4} (${formatINR(b.balance)})</option>`).join('') +
        `<option value="wallet">Yogi Pay Wallet (${formatINR(state.walletBalance)})</option>`;
    }

    function openSendModal(mode = 'mobile', prefill = {}) {
      const titles = { mobile: 'Send to Mobile Number', bank: 'Send to Bank / UPI ID', upi: 'Pay Merchant / UPI' };
      const label = mode === 'mobile' ? 'Mobile Number' : (mode === 'bank' ? 'Account No. / UPI ID' : 'UPI ID');
      openModal(`
        <div class="p-5">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-base font-bold text-slate-900">${titles[mode] || 'Send Money'}</h3>
            <button type="button" id="mClose" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <form id="sendForm" class="space-y-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">${label}</label>
              <input id="sfTo" type="text" required value="${escapeHtml(prefill.to || prefill.upi || '')}" placeholder="${mode === 'mobile' ? 'Enter 10-digit number' : 'name@bank'}" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-yogi-500" />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Recipient Name</label>
              <input id="sfName" type="text" required value="${escapeHtml(prefill.name || '')}" placeholder="e.g. Rahul Sharma" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-yogi-500" />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Amount (₹)</label>
              <input id="sfAmt" type="number" min="1" step="0.01" required value="${prefill.amount || ''}" placeholder="Enter amount" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-lg font-extrabold text-yogi-800 focus:outline-none focus:ring-2 focus:ring-yogi-500" />
              <div class="flex gap-1.5 mt-2">
                ${[100, 250, 500, 1000].map(v => `<button type="button" data-quick-amt="${v}" class="px-2.5 py-1 rounded-lg bg-yogi-50 text-yogi-700 text-xs font-bold hover:bg-yogi-100">₹${v}</button>`).join('')}
              </div>
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Pay From</label>
              <select id="sfSource" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-yogi-500">
                ${sourceSelectOptions()}
              </select>
            </div>
            <button type="submit" class="w-full py-3 rounded-xl bg-yogi-600 hover:bg-yogi-700 text-white text-sm font-bold shadow-md transition">
              Proceed to Pay
            </button>
          </form>
        </div>
      `);
      document.getElementById('mClose').addEventListener('click', closeModal);
      document.querySelectorAll('[data-quick-amt]').forEach(b => {
        b.addEventListener('click', () => { document.getElementById('sfAmt').value = b.dataset.quickAmt; });
      });
      document.getElementById('sendForm').addEventListener('submit', e => {
        e.preventDefault();
        const to = document.getElementById('sfTo').value.trim();
        const name = document.getElementById('sfName').value.trim();
        const amt = Number(document.getElementById('sfAmt').value);
        const sourceId = document.getElementById('sfSource').value;
        if (amt <= 0) return showToast('Enter a valid amount');
        openPinModal({
          title: `Pay ${name}`,
          subtitle: to,
          amountText: formatINR(amt),
          onSuccess: () => executeDebit({ title: name, sub: to, amount: amt, category: prefill.category || 'Transfer', sourceId })
        });
      });
    }

    function openSelfTransferModal() {
      if (state.banks.length < 2) {
        showToast('Add a second bank account in Profile first!');
        return;
      }
      openModal(`
        <div class="p-5">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-base font-bold text-slate-900">To Self Account</h3>
            <button type="button" id="mClose" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <form id="selfForm" class="space-y-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">From Account</label>
              <select id="selfFrom" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white">
                ${state.banks.map((b, i) => `<option value="${b.id}" ${i === 0 ? 'selected' : ''}>${escapeHtml(b.name)} ••${b.last4} (${formatINR(b.balance)})</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">To Account</label>
              <select id="selfTo" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white">
                ${state.banks.map((b, i) => `<option value="${b.id}" ${i === 1 ? 'selected' : ''}>${escapeHtml(b.name)} ••${b.last4} (${formatINR(b.balance)})</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Amount (₹)</label>
              <input id="selfAmt" type="number" min="1" required placeholder="e.g. 2000" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-lg font-extrabold text-yogi-800" />
            </div>
            <button type="submit" class="w-full py-3 rounded-xl bg-yogi-600 hover:bg-yogi-700 text-white text-sm font-bold">Transfer Now</button>
          </form>
        </div>
      `);
      document.getElementById('mClose').addEventListener('click', closeModal);
      document.getElementById('selfForm').addEventListener('submit', e => {
        e.preventDefault();
        const fromId = document.getElementById('selfFrom').value;
        const toId = document.getElementById('selfTo').value;
        const amt = Number(document.getElementById('selfAmt').value);
        if (fromId === toId) return showToast('Select two different accounts');
        const fromB = state.banks.find(b => b.id === fromId);
        const toB = state.banks.find(b => b.id === toId);
        if (fromB.balance < amt) return showToast('Insufficient balance');
        openPinModal({
          title: 'Self Account Transfer',
          subtitle: `${fromB.last4} → ${toB.last4}`,
          amountText: formatINR(amt),
          onSuccess: () => {
            fromB.balance -= amt;
            toB.balance += amt;
            const txn = { id: genTxnId(), title: `Self Transfer (${toB.name.split(' ')[0]})`, sub: `${fromB.last4} to ${toB.last4}`, amount: amt, type: 'debit', category: 'Self', bank: `${fromB.name.split(' ')[0]} ••${fromB.last4}`, time: nowLabel(), status: 'SUCCESS' };
            state.transactions.unshift(txn);
            saveState();
            playChime('success');
            renderAll();
            openSuccessModal(txn, null);
          }
        });
      });
    }

    function openCheckBalanceModal() {
      openModal(`
        <div class="p-5">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-base font-bold text-slate-900">Check Bank Balance</h3>
            <button type="button" id="mClose" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <p class="text-xs text-slate-500 mb-3">Select an account and verify with your 4-digit UPI PIN.</p>
          <div class="space-y-2.5">
            ${state.banks.map(b => `
              <button type="button" data-check-bank="${b.id}" class="w-full p-3.5 rounded-2xl border border-slate-200 hover:border-yogi-500 hover:bg-yogi-50/40 flex items-center justify-between transition text-left">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-gradient-to-br ${b.color} text-white flex items-center justify-center"><i data-lucide="landmark" class="w-5 h-5"></i></div>
                  <div>
                    <p class="text-xs font-bold text-slate-800">${escapeHtml(b.name)}</p>
                    <p class="text-[11px] text-slate-500">Account ••${b.last4}</p>
                  </div>
                </div>
                <i data-lucide="chevron-right" class="w-4 h-4 text-slate-400"></i>
              </button>
            `).join('')}
          </div>
        </div>
      `);
      document.getElementById('mClose').addEventListener('click', closeModal);
      document.querySelectorAll('[data-check-bank]').forEach(btn => {
        btn.addEventListener('click', () => {
          const bank = state.banks.find(b => b.id === btn.dataset.checkBank);
          openPinModal({
            title: 'Fetch Bank Balance',
            subtitle: `${bank.name} ••${bank.last4}`,
            amountText: '',
            onSuccess: () => {
              playChime('success');
              openModal(`
                <div class="p-6 text-center">
                  <div class="w-14 h-14 mx-auto rounded-full bg-yogi-100 text-yogi-700 flex items-center justify-center mb-3">
                    <i data-lucide="landmark" class="w-7 h-7"></i>
                  </div>
                  <p class="text-xs font-semibold text-slate-500">${escapeHtml(bank.name)} ••${bank.last4}</p>
                  <p class="text-[11px] font-bold uppercase text-emerald-600 mt-2">Available Balance</p>
                  <h2 class="text-3xl font-extrabold text-slate-900 mt-1">${formatINR(bank.balance)}</h2>
                  <button type="button" id="balDone" class="mt-5 w-full py-3 rounded-xl bg-yogi-600 text-white text-sm font-bold">Done</button>
                </div>
              `);
              document.getElementById('balDone').addEventListener('click', closeModal);
            }
          });
        });
      });
    }

    function openWalletModal() {
      openModal(`
        <div class="p-5">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-base font-bold text-slate-900">Yogi Pay Wallet</h3>
            <button type="button" id="mClose" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <div class="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-4 mb-4">
            <p class="text-xs text-blue-100">Available Wallet Balance</p>
            <h2 class="text-3xl font-extrabold mt-1">${formatINR(state.walletBalance)}</h2>
          </div>
          <form id="walletTopupForm" class="space-y-3">
            <label class="block text-[11px] font-bold text-slate-600">Add Money to Wallet (₹)</label>
            <input id="wtAmt" type="number" min="10" required value="500" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-lg font-extrabold text-blue-800" />
            <div class="flex gap-1.5">
              ${[200, 500, 1000, 2000].map(v => `<button type="button" data-wt-amt="${v}" class="px-3 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100">+₹${v}</button>`).join('')}
            </div>
            <select id="wtBank" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white">
              ${state.banks.map(b => `<option value="${b.id}">${escapeHtml(b.name)} ••${b.last4} (${formatINR(b.balance)})</option>`).join('')}
            </select>
            <button type="submit" class="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold">Top Up Wallet</button>
          </form>
        </div>
      `);
      document.getElementById('mClose').addEventListener('click', closeModal);
      document.querySelectorAll('[data-wt-amt]').forEach(b => {
        b.addEventListener('click', () => { document.getElementById('wtAmt').value = b.dataset.wtAmt; });
      });
      document.getElementById('walletTopupForm').addEventListener('submit', e => {
        e.preventDefault();
        const amt = Number(document.getElementById('wtAmt').value);
        const bank = state.banks.find(b => b.id === document.getElementById('wtBank').value);
        if (!bank || bank.balance < amt) return showToast('Insufficient bank balance');
        openPinModal({
          title: 'Add Money to Wallet',
          subtitle: `From ${bank.name} ••${bank.last4}`,
          amountText: formatINR(amt),
          onSuccess: () => {
            bank.balance -= amt;
            state.walletBalance += amt;
            const txn = { id: genTxnId(), title: 'Yogi Wallet Top-up', sub: `From ${bank.name}`, amount: amt, type: 'credit', category: 'Wallet', bank: 'Yogi Wallet', time: nowLabel(), status: 'SUCCESS' };
            state.transactions.unshift(txn);
            saveState();
            playChime('success');
            renderAll();
            openSuccessModal(txn, null);
          }
        });
      });
    }

    function openBillModal(type) {
      const cfg = BILL_CONFIG[type] || BILL_CONFIG.electricity;
      const plansHtml = cfg.plans ? `
        <div class="space-y-1.5">
          <p class="text-[11px] font-bold text-slate-600">Select Popular Plan</p>
          ${cfg.plans.map(p => `
            <button type="button" data-plan-amt="${p.amt}" class="w-full p-2.5 rounded-xl border border-slate-200 hover:border-yogi-500 hover:bg-yogi-50/50 flex items-center justify-between text-left transition">
              <span class="text-xs font-medium text-slate-700">${escapeHtml(p.desc)}</span>
              <span class="text-xs font-extrabold text-yogi-700 shrink-0 ml-2">₹${p.amt}</span>
            </button>
          `).join('')}
        </div>
      ` : '';

      openModal(`
        <div class="p-5">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-base font-bold text-slate-900">${escapeHtml(cfg.title)}</h3>
            <button type="button" id="mClose" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <form id="billForm" class="space-y-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Provider / Operator</label>
              <select id="bfProvider" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white">
                ${cfg.providers.map(pr => `<option value="${escapeHtml(pr)}">${escapeHtml(pr)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">${escapeHtml(cfg.label)}</label>
              <input id="bfNumber" type="text" required placeholder="${escapeHtml(cfg.placeholder)}" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
            </div>
            ${plansHtml}
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Amount (₹)</label>
              <input id="bfAmt" type="number" min="1" required value="${cfg.defaultAmt || 299}" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-lg font-extrabold text-yogi-800" />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Pay Using</label>
              <select id="bfSource" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white">
                ${sourceSelectOptions()}
              </select>
            </div>
            <button type="submit" class="w-full py-3 rounded-xl bg-yogi-600 hover:bg-yogi-700 text-white text-sm font-bold">Pay Bill Securely</button>
          </form>
        </div>
      `);
      document.getElementById('mClose').addEventListener('click', closeModal);
      document.querySelectorAll('[data-plan-amt]').forEach(btn => {
        btn.addEventListener('click', () => { document.getElementById('bfAmt').value = btn.dataset.planAmt; });
      });
      document.getElementById('billForm').addEventListener('submit', e => {
        e.preventDefault();
        const provider = document.getElementById('bfProvider').value;
        const num = document.getElementById('bfNumber').value.trim();
        const amt = Number(document.getElementById('bfAmt').value);
        const sourceId = document.getElementById('bfSource').value;
        openPinModal({
          title: cfg.title,
          subtitle: `${provider} • ${num}`,
          amountText: formatINR(amt),
          onSuccess: () => executeDebit({ title: provider, sub: `ID: ${num}`, amount: amt, category: 'Bill', sourceId })
        });
      });
    }

    function openScanModal() {
      openModal(`
        <div class="p-5">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-base font-bold text-slate-900">Scan & Pay QR</h3>
            <button type="button" id="mClose" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <div class="relative rounded-2xl bg-slate-900 h-44 overflow-hidden flex items-center justify-center mb-4">
            <div class="w-32 h-32 border-2 border-purple-400/80 rounded-2xl relative flex items-center justify-center">
              <i data-lucide="qr-code" class="w-16 h-16 text-white/25"></i>
              <div class="scan-line absolute left-1 right-1 h-0.5 bg-emerald-400 shadow-[0_0_12px_#34d399]"></div>
            </div>
            <p class="absolute bottom-2.5 text-[11px] text-slate-300">Simulated scanner — pick a merchant QR below</p>
          </div>
          <div class="space-y-2">
            ${state.stores.slice(0, 3).map(s => `
              <button type="button" data-qr-store="${s.id}" class="w-full p-2.5 rounded-xl border border-slate-200 hover:border-yogi-500 hover:bg-yogi-50/40 flex items-center justify-between transition text-left">
                <div>
                  <p class="text-xs font-bold text-slate-800">${escapeHtml(s.name)}</p>
                  <p class="text-[10px] text-slate-500">${escapeHtml(s.upi)}</p>
                </div>
                <span class="text-xs font-extrabold text-yogi-700">₹${s.defaultAmt}</span>
              </button>
            `).join('')}
          </div>
          <button type="button" id="switchToMyQrBtn" class="mt-3 w-full py-2.5 rounded-xl bg-yogi-50 text-yogi-700 text-xs font-bold hover:bg-yogi-100 transition">
            Show My Yogi Pay QR Code
          </button>
        </div>
      `);
      document.getElementById('mClose').addEventListener('click', closeModal);
      document.getElementById('switchToMyQrBtn').addEventListener('click', openMyQrModal);
      document.querySelectorAll('[data-qr-store]').forEach(btn => {
        btn.addEventListener('click', () => {
          const s = state.stores.find(x => x.id === btn.dataset.qrStore);
          if (s) openSendModal('upi', { name: s.name, to: s.upi, amount: s.defaultAmt, category: 'Merchant' });
        });
      });
    }

    function generateFakeQrSvg(seedText) {
      const size = 21;
      let hash = 0;
      for (let i = 0; i < seedText.length; i++) hash = ((hash << 5) - hash + seedText.charCodeAt(i)) | 0;
      const rand = () => { hash = (hash * 1664525 + 1013904223) | 0; return (hash >>> 0) / 4294967296; };

      const isFinder = (r, c) =>
        (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
      const finderFill = (r, c) => {
        const lr = r < 7 ? r : r - (size - 7);
        const lc = c < 7 ? c : c - (size - 7);
        if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
        if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
        return false;
      };

      let rects = '';
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const filled = isFinder(r, c) ? finderFill(r, c) : rand() > 0.48;
          if (filled) rects += `<rect x="${c}" y="${r}" width="1" height="1" rx="0.15" fill="#270d44" />`;
        }
      }
      return `<svg viewBox="-1 -1 ${size + 2} ${size + 2}" class="w-48 h-48 mx-auto rounded-2xl bg-white p-2 border border-purple-100 shadow-inner">${rects}</svg>`;
    }

    function openMyQrModal() {
      openModal(`
        <div class="p-5 text-center">
          <div class="flex items-center justify-between mb-2">
            <h3 class="text-base font-bold text-slate-900">My Yogi Pay QR</h3>
            <button type="button" id="mClose" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <p class="text-xs text-slate-500 mb-3">Scan with any UPI app (demo visual)</p>
          ${generateFakeQrSvg('yogi@yogipay')}
          <p class="text-sm font-extrabold text-slate-900 mt-3">Yogi Kumar</p>
          <p class="text-xs font-semibold text-yogi-700">yogi@yogipay</p>
          <div class="grid grid-cols-2 gap-2 mt-4">
            <button type="button" id="copyMyUpiBtn" class="py-2.5 rounded-xl bg-yogi-600 text-white text-xs font-bold">Copy UPI ID</button>
            <button type="button" id="simIncomingBtn" class="py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">Simulate +₹500</button>
          </div>
        </div>
      `);
      document.getElementById('mClose').addEventListener('click', closeModal);
      document.getElementById('copyMyUpiBtn').addEventListener('click', () => copyText('yogi@yogipay', 'UPI ID yogi@yogipay copied!'));
      document.getElementById('simIncomingBtn').addEventListener('click', () => simulateIncoming(500));
    }

    function simulateIncoming(amt = 500) {
      const bank = getPrimaryBank();
      bank.balance += amt;
      const txn = {
        id: genTxnId(),
        title: 'Demo Sender (QR)',
        sub: 'friend@yogipay',
        amount: amt,
        type: 'credit',
        category: 'Transfer',
        bank: `${bank.name.split(' ')[0]} ••${bank.last4}`,
        time: nowLabel(),
        status: 'SUCCESS'
      };
      state.transactions.unshift(txn);
      state.notifications.unshift({ id: 'n' + Date.now(), title: `Received ${formatINR(amt)}`, body: `Demo incoming payment added to ${bank.name}.`, time: txn.time, read: false });
      saveState();
      playChime('success');
      fireConfetti();
      renderAll();
      showToast(`Received ${formatINR(amt)} in ${bank.name}!`);
      closeModal();
    }

    function scratchCard(id) {
      const card = state.scratchCards.find(c => c.id === id);
      if (!card || card.scratched) return;
      card.scratched = true;
      state.walletBalance = Number((state.walletBalance + card.amount).toFixed(2));
      state.transactions.unshift({
        id: genTxnId(),
        title: 'Cashback Reward',
        sub: card.title,
        amount: card.amount,
        type: 'credit',
        category: 'Reward',
        bank: 'Yogi Wallet',
        time: nowLabel(),
        status: 'SUCCESS'
      });
      saveState();
      playChime('success');
      fireConfetti();
      renderAll();
      showToast(`🎉 You won ${formatINR(card.amount)} cashback!`);
    }

    function openReceiptModal(id) {
      const t = state.transactions.find(x => x.id === id);
      if (!t) return;
      const isCredit = t.type === 'credit';
      openModal(`
        <div class="p-5">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-base font-bold text-slate-900">Transaction Details</h3>
            <button type="button" id="mClose" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <div class="text-center py-3 rounded-2xl ${isCredit ? 'bg-emerald-50' : 'bg-yogi-50'} mb-4">
            <p class="text-[11px] font-bold uppercase ${isCredit ? 'text-emerald-700' : 'text-yogi-700'}">${isCredit ? 'Amount Received' : 'Amount Paid'}</p>
            <h2 class="text-3xl font-extrabold text-slate-900 mt-0.5">${formatINR(t.amount)}</h2>
            <p class="text-xs font-semibold text-slate-700 mt-1">${escapeHtml(t.title)}</p>
          </div>
          <div class="space-y-2 text-xs">
            <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="text-slate-500">Status</span><span class="font-bold text-emerald-600">${t.status}</span></div>
            <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="text-slate-500">Transaction ID</span><span class="font-bold text-slate-800">${t.id}</span></div>
            <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="text-slate-500">Details</span><span class="font-medium text-slate-700">${escapeHtml(t.sub)}</span></div>
            <div class="flex justify-between py-1.5 border-b border-slate-100"><span class="text-slate-500">Account</span><span class="font-semibold text-slate-800">${escapeHtml(t.bank)}</span></div>
            <div class="flex justify-between py-1.5"><span class="text-slate-500">Date & Time</span><span class="font-medium text-slate-700">${escapeHtml(t.time)}</span></div>
          </div>
          <div class="grid grid-cols-2 gap-2 mt-4">
            <button type="button" id="copyTxnIdBtn" class="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700">Copy Txn ID</button>
            ${!isCredit && t.category !== 'Self' ? `<button type="button" id="repeatPayBtn" class="py-2.5 rounded-xl bg-yogi-600 hover:bg-yogi-700 text-xs font-bold text-white">Pay Again</button>` : `<button type="button" id="receiptDoneBtn" class="py-2.5 rounded-xl bg-yogi-600 text-xs font-bold text-white">Close</button>`}
          </div>
        </div>
      `);
      document.getElementById('mClose').addEventListener('click', closeModal);
      document.getElementById('copyTxnIdBtn').addEventListener('click', () => copyText(t.id, `Copied ${t.id}`));
      const done = document.getElementById('receiptDoneBtn');
      if (done) done.addEventListener('click', closeModal);
      const rep = document.getElementById('repeatPayBtn');
      if (rep) rep.addEventListener('click', () => openSendModal('upi', { name: t.title, to: t.sub, amount: t.amount }));
    }

    function openNotificationsModal() {
      state.notifications.forEach(n => { n.read = true; });
      saveState();
      renderAll();
      openModal(`
        <div class="p-5">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-base font-bold text-slate-900">Notifications</h3>
            <button type="button" id="mClose" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <div class="space-y-2">
            ${state.notifications.slice(0, 8).map(n => `
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p class="text-xs font-bold text-slate-800">${escapeHtml(n.title)}</p>
                <p class="text-[11px] text-slate-600 mt-0.5">${escapeHtml(n.body)}</p>
                <p class="text-[10px] text-slate-400 mt-1">${escapeHtml(n.time)}</p>
              </div>
            `).join('') || '<p class="text-xs text-slate-400 text-center py-4">All caught up!</p>'}
          </div>
        </div>
      `);
      document.getElementById('mClose').addEventListener('click', closeModal);
    }

    function openAddBankModal() {
      openModal(`
        <div class="p-5">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-base font-bold text-slate-900">Link Bank Account (Demo)</h3>
            <button type="button" id="mClose" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <form id="addBankForm" class="space-y-3">
            <select id="abName" class="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white">
              <option value="ICICI Bank">ICICI Bank</option>
              <option value="Punjab National Bank">Punjab National Bank</option>
              <option value="Axis Bank">Axis Bank</option>
              <option value="Bank of Baroda">Bank of Baroda</option>
            </select>
            <input id="abLast4" type="text" maxlength="4" pattern="\\d{4}" required placeholder="Last 4 digits (e.g. 6789)" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
            <button type="submit" class="w-full py-3 rounded-xl bg-yogi-600 text-white text-sm font-bold">Link Account</button>
          </form>
        </div>
      `);
      document.getElementById('mClose').addEventListener('click', closeModal);
      document.getElementById('addBankForm').addEventListener('submit', e => {
        e.preventDefault();
        const name = document.getElementById('abName').value;
        const last4 = document.getElementById('abLast4').value;
        state.banks.push({
          id: 'bk' + Date.now(),
          name,
          last4,
          ifsc: name.slice(0, 4).toUpperCase() + '0000' + last4.slice(0, 3),
          balance: 15000,
          color: 'from-teal-600 to-emerald-700',
          branch: 'Patna Branch'
        });
        saveState();
        renderAll();
        closeModal();
        showToast(`${name} ••${last4} linked with ₹15,000 demo balance!`);
      });
    }

    function openChangePinModal() {
      openModal(`
        <div class="p-5">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-base font-bold text-slate-900">Change Demo UPI PIN</h3>
            <button type="button" id="mClose" class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <form id="changePinForm" class="space-y-3">
            <input id="newPinInput" type="password" inputmode="numeric" maxlength="4" pattern="\\d{4}" required placeholder="Enter new 4-digit PIN" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-center text-lg tracking-widest font-bold" />
            <button type="submit" class="w-full py-3 rounded-xl bg-yogi-600 text-white text-sm font-bold">Update PIN</button>
          </form>
        </div>
      `);
      document.getElementById('mClose').addEventListener('click', closeModal);
      document.getElementById('changePinForm').addEventListener('submit', e => {
        e.preventDefault();
        const np = document.getElementById('newPinInput').value.trim();
        if (!/^\d{4}$/.test(np)) return showToast('PIN must be 4 digits');
        state.upiPin = np;
        saveState();
        renderAll();
        closeModal();
        showToast(`Demo UPI PIN updated to ${np}`);
      });
    }

    // =========================================================================
    // Event Wiring
    // =========================================================================
    document.querySelectorAll('[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const a = btn.dataset.action;
        if (a === 'send-mobile') openSendModal('mobile');
        else if (a === 'send-bank') openSendModal('bank');
        else if (a === 'send-self') openSelfTransferModal();
        else if (a === 'check-balance') openCheckBalanceModal();
        else if (a === 'wallet') openWalletModal();
        else if (a === 'my-qr') openMyQrModal();
        else if (a === 'refer') copyText('YOGI100', 'Referral code YOGI100 copied! Share to earn ₹100.');
      });
    });

    document.querySelectorAll('[data-bill]').forEach(btn => {
      btn.addEventListener('click', () => openBillModal(btn.dataset.bill));
    });

    document.querySelectorAll('[data-buy-gold]').forEach(btn => {
      btn.addEventListener('click', () => {
        const amt = Number(btn.dataset.buyGold);
        const grams = amt / GOLD_RATE_PER_G;
        openPinModal({
          title: 'Buy 24K Digital Gold',
          subtitle: `${grams.toFixed(4)} g (demo rate)`,
          amountText: formatINR(amt),
          onSuccess: () => {
            if (executeDebit({ title: '24K Digital Gold', sub: `${grams.toFixed(4)} g added to vault`, amount: amt, category: 'Wealth', sourceId: state.primaryBankId })) {
              state.goldGrams += grams;
              saveState();
              renderAll();
            }
          }
        });
      });
    });

    document.querySelectorAll('.store-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentStoreCat = btn.dataset.storeCat;
        document.querySelectorAll('.store-cat-btn').forEach(b => {
          const active = b.dataset.storeCat === currentStoreCat;
          b.className = `store-cat-btn px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${active ? 'bg-yogi-600 text-white' : 'bg-slate-100 text-slate-600'}`;
        });
        renderStores();
      });
    });

    document.querySelectorAll('.hist-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentHistFilter = btn.dataset.histFilter;
        document.querySelectorAll('.hist-filter-btn').forEach(b => {
          const active = b.dataset.histFilter === currentHistFilter;
          b.className = `hist-filter-btn px-3 py-1 rounded-full text-[11px] font-semibold shrink-0 ${active ? 'bg-yogi-600 text-white' : 'bg-slate-100 text-slate-600'}`;
        });
        renderHistory();
      });
    });

    document.getElementById('historySearch').addEventListener('input', renderHistory);
    document.getElementById('headerProfileBtn').addEventListener('click', () => switchTab('profile'));
    document.getElementById('openScanHeaderBtn').addEventListener('click', openScanModal);
    document.getElementById('bottomScanBtn').addEventListener('click', openScanModal);
    document.getElementById('sideScanBtn').addEventListener('click', openScanModal);
    document.getElementById('sideSimulateReceiveBtn').addEventListener('click', () => simulateIncoming(500));
    document.getElementById('openNotifBtn').addEventListener('click', openNotificationsModal);
    document.getElementById('copyUpiProfileBtn').addEventListener('click', () => copyText('yogi@yogipay', 'UPI ID copied!'));
    document.getElementById('openAddBankBtn').addEventListener('click', openAddBankModal);
    document.getElementById('openChangePinBtn').addEventListener('click', openChangePinModal);
    document.getElementById('soundToggleBtn').addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      saveState();
      renderAll();
      showToast(state.soundEnabled ? 'Payment chime ON' : 'Payment chime muted');
    });
    document.getElementById('resetDemoBtn').addEventListener('click', () => {
      state = createDefaultState();
      saveState();
      renderAll();
      showToast('Demo data reset!');
    });

    document.getElementById('modalRoot').addEventListener('click', e => {
      if (e.target.id === 'modalRoot') closeModal();
    });

    document.getElementById('bannerActionBtn').addEventListener('click', () => {
      BANNERS[bannerIdx].action();
    });

    setInterval(() => {
      bannerIdx = (bannerIdx + 1) % BANNERS.length;
      const b = BANNERS[bannerIdx];
      document.getElementById('bannerTitle').textContent = b.title;
      document.getElementById('bannerSub').textContent = b.sub;
      document.getElementById('bannerActionBtn').textContent = b.btn;
    }, 5500);

    // Init
    renderAll();
