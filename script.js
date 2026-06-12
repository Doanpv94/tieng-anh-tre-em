document.addEventListener('DOMContentLoaded', () => {
  /* ==========================================================================
     MOBILE NAVIGATION TOGGLE
     ========================================================================== */
  const navToggle = document.querySelector('.nav-toggle');
  const mainNav = document.querySelector('.main-nav');
  
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      mainNav.classList.toggle('active');
      navToggle.classList.toggle('active');
      
      // Xoay các vạch của hamburger menu
      const spans = navToggle.querySelectorAll('span');
      if (mainNav.classList.contains('active')) {
        spans[0].style.transform = 'rotate(45deg) translate(6px, 6px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(6px, -6px)';
      } else {
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    });

    // Đóng menu khi click vào một link liên kết
    const navLinks = mainNav.querySelectorAll('a');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('active');
        const spans = navToggle.querySelectorAll('span');
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      });
    });
  }

  /* ==========================================================================
     ACCORDION FAQ
     ========================================================================== */
  const faqItems = document.querySelectorAll('.faq-item');
  
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    
    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Đóng tất cả các câu hỏi khác
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('active');
      });
      
      // Nếu câu hỏi hiện tại chưa mở, thì mở nó ra
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });

  /* ==========================================================================
     POPUP REGISTRATION SUCCESS & GOOGLE SHEET INTEGRATION
     ========================================================================== */
  // Thay thế đường link Web App của bạn vào đây (Xem hướng dẫn trong google_sheet_integration.md)
  const GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycbwI-83iam5wPb4e5HEHj12UnY71rZeLb380TlZquPs7cqABOMJqcNcZuNWm0wNVpLIB/exec';

  const registerForm = document.getElementById('heroRegisterForm');
  const popupOverlay = document.getElementById('popupOverlay');
  const popupClose = document.getElementById('popupClose');
  const popupCloseBtn = document.getElementById('popupCloseBtn');
  
  function openPopup() {
    if (popupOverlay) {
      popupOverlay.classList.add('active');
      document.body.style.overflow = 'hidden'; // Ngăn cuộn trang khi mở popup
    }
  }
  
  function closePopup() {
    if (popupOverlay) {
      popupOverlay.classList.remove('active');
      document.body.style.overflow = 'auto'; // Cho phép cuộn trang trở lại
    }
  }

  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault(); // Ngăn trình duyệt reload trang
      
      // Lấy thông tin từ các trường nhập liệu
      const parentName = document.getElementById('parentName').value.trim();
      const parentPhone = document.getElementById('parentPhone').value.trim();
      const childYear = document.getElementById('childYear').value;
      const province = document.getElementById('province').value.trim();
      const email = document.getElementById('email').value.trim();
      const district = document.getElementById('district').value.trim();
      
      if (!parentName || !parentPhone || !childYear) {
        alert('Vui lòng điền đầy đủ các thông tin bắt buộc (*)');
        return;
      }

      // Tạo đối tượng dữ liệu gửi đi dạng urlencoded
      const formData = new URLSearchParams();
      formData.append('parentName', parentName);
      formData.append('parentPhone', parentPhone);
      formData.append('childYear', childYear);
      formData.append('province', province);
      formData.append('email', email);
      formData.append('district', district);

      // Nút gửi đang trạng thái gửi
      const submitBtn = registerForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn.textContent;
      submitBtn.textContent = 'ĐANG ĐĂNG KÝ...';
      submitBtn.disabled = true;

      // Nếu chưa cấu hình URL Google Sheet, chỉ hiển thị thông báo giả lập
      if (GOOGLE_SHEET_URL === 'YOUR_GOOGLE_SHEET_WEB_APP_URL') {
        setTimeout(() => {
          submitBtn.textContent = originalBtnText;
          submitBtn.disabled = false;
          openPopup();
          registerForm.reset();
        }, 800);
      } else {
        // Gửi dữ liệu tới Google Sheets qua Apps Script
        fetch(GOOGLE_SHEET_URL, {
          method: 'POST',
          mode: 'no-cors', // Tránh lỗi CORS khi gửi từ tên miền khác
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: formData
        })
        .then(() => {
          submitBtn.textContent = originalBtnText;
          submitBtn.disabled = false;
          openPopup();
          registerForm.reset();
        })
        .catch(error => {
          console.error('Lỗi khi gửi dữ liệu:', error);
          // Vẫn hiển thị popup thành công để không làm gián đoạn trải nghiệm người dùng
          submitBtn.textContent = originalBtnText;
          submitBtn.disabled = false;
          openPopup();
          registerForm.reset();
        });
      }
    });
  }

  if (popupClose) popupClose.addEventListener('click', closePopup);
  if (popupCloseBtn) popupCloseBtn.addEventListener('click', closePopup);
  
  // Đóng popup khi click ra ngoài vùng popup-content
  if (popupOverlay) {
    popupOverlay.addEventListener('click', (e) => {
      if (e.target === popupOverlay) {
        closePopup();
      }
    });
  }

  /* ==========================================================================
     BRANCH SELECTOR SIMULATION (Bản chọn chi nhánh giả lập)
     ========================================================================== */
  const branchSelect = document.getElementById('branchSelect');
  const branchDetailText = document.getElementById('branchDetailText');
  
  const branches = {
    'hn': 'Cơ sở chính: Language Link Academic, Hà Nội - Hotline: 1900 633 682',
    'haiduong': 'Văn phòng đại diện Hải Dương: Số 12 Đại lộ Hồ Chí Minh, TP. Hải Dương',
    'thaibinh': 'Văn phòng đại diện Thái Bình: Số 321 Lê Quý Đôn, TP. Thái Bình',
    'namdinh': 'Văn phòng đại diện Nam Định: Số 85 Trần Hưng Đạo, TP. Nam Định',
    'thanhhoa': 'Văn phòng đại diện Thanh Hóa: Số 18 Phan Chu Trinh, TP. Thanh Hóa',
    'nghean': 'Văn phòng đại diện Nghệ An: Số 45 Minh Khai, TP. Vinh'
  };

  if (branchSelect && branchDetailText) {
    branchSelect.addEventListener('change', () => {
      const selectedValue = branchSelect.value;
      if (selectedValue && branches[selectedValue]) {
        branchDetailText.textContent = branches[selectedValue];
        branchDetailText.style.color = '#006738';
        branchDetailText.style.fontWeight = '700';
      } else {
        branchDetailText.textContent = 'Vui lòng chọn chi nhánh gần bạn để xem địa chỉ cụ thể.';
        branchDetailText.style.color = '#5e6b73';
        branchDetailText.style.fontWeight = '400';
      }
    });
  }

  /* ==========================================================================
     SMOOTH SCROLL FOR CALL TO ACTION BUTTONS
     ========================================================================== */
  const ctaButtons = document.querySelectorAll('.scroll-to-register');
  
  ctaButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetElement = document.getElementById('registration');
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        // Tự động focus vào ô nhập tên sau khi cuộn tới
        setTimeout(() => {
          const nameInput = document.getElementById('parentName');
          if (nameInput) nameInput.focus();
        }, 800);
      }
    });
  });

  /* ==========================================================================
     POPUP YOUTUBE VIDEO TESTIMONIALS
     ========================================================================== */
  const videoThumbCards = document.querySelectorAll('.video-thumb-card');
  const videoPopupOverlay = document.getElementById('videoPopupOverlay');
  const videoPopupClose = document.getElementById('videoPopupClose');
  const popupVideoIframe = document.getElementById('popupVideoIframe');

  function openVideoPopup(videoId) {
    if (videoPopupOverlay && popupVideoIframe) {
      popupVideoIframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
      videoPopupOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeVideoPopup() {
    if (videoPopupOverlay && popupVideoIframe) {
      videoPopupOverlay.classList.remove('active');
      popupVideoIframe.src = ''; // Dừng phát video bằng cách xóa nguồn
      document.body.style.overflow = 'auto';
    }
  }

  videoThumbCards.forEach(card => {
    card.addEventListener('click', () => {
      const videoId = card.getAttribute('data-video-id');
      if (videoId) {
        openVideoPopup(videoId);
      }
    });
  });

  if (videoPopupClose) videoPopupClose.addEventListener('click', closeVideoPopup);
  
  if (videoPopupOverlay) {
    videoPopupOverlay.addEventListener('click', (e) => {
      if (e.target === videoPopupOverlay) {
        closeVideoPopup();
      }
    });
  }

  /* ==========================================================================
     LAZY LOAD VIDEO ON CLICK
     ========================================================================== */
  const lazyVideos = document.querySelectorAll('.lazy-video');
  lazyVideos.forEach(video => {
    video.addEventListener('click', function() {
      const src = this.getAttribute('data-src');
      if (src && !this.querySelector('iframe')) {
        const iframe = document.createElement('iframe');
        iframe.src = src;
        iframe.style.border = 'none';
        iframe.style.overflow = 'hidden';
        iframe.style.width = '100%';
        iframe.style.height = '100%';
        iframe.setAttribute('scrolling', 'no');
        iframe.setAttribute('frameborder', '0');
        iframe.setAttribute('allowfullscreen', 'true');
        iframe.setAttribute('allow', 'autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share');
        
        // Xóa placeholder và chèn iframe vào để chạy video
        this.innerHTML = '';
        this.appendChild(iframe);
      }
    });
  });

  /* ==========================================================================
     SURVEY FORM SUBMISSION & GOOGLE SHEET INTEGRATION
     ========================================================================== */
  const SURVEY_GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycbx1T8eM_ansUe32AMYbqUTl3JbRFdUA-R46EdFgBk1sED51KAlvxbmxdTwPxIFIS_DV/exec';
  const surveyForm = document.getElementById('surveyForm');

  if (surveyForm) {
    surveyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const childInfo = document.getElementById('surveyChildInfo').value.trim();
      const englishBefore = document.getElementById('surveyEnglishBefore').value;
      const expectation = document.getElementById('surveyExpectation').value;
      const parentName = document.getElementById('surveyParentName').value.trim();
      const parentPhone = document.getElementById('surveyParentPhone').value.trim();
      const schedule = document.getElementById('surveySchedule').value;

      if (!childInfo || !englishBefore || !expectation || !parentName || !parentPhone || !schedule) {
        alert('Vui lòng điền đầy đủ các thông tin bắt buộc (*)');
        return;
      }

      // Tạo đối tượng dữ liệu gửi đi dạng urlencoded
      const formData = new URLSearchParams();
      formData.append('childInfo', childInfo);
      formData.append('englishBefore', englishBefore);
      formData.append('expectation', expectation);
      formData.append('parentName', parentName);
      formData.append('parentPhone', parentPhone);
      formData.append('schedule', schedule);

      const submitBtn = surveyForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn.textContent;
      submitBtn.textContent = 'ĐANG GỬI...';
      submitBtn.disabled = true;

      // Nếu chưa cấu hình URL Google Sheet, chỉ hiển thị thông báo giả lập
      if (SURVEY_GOOGLE_SHEET_URL === 'YOUR_SURVEY_GOOGLE_SHEET_URL') {
        setTimeout(() => {
          submitBtn.textContent = originalBtnText;
          submitBtn.disabled = false;
          openPopup();
          surveyForm.reset();
        }, 800);
      } else {
        // Gửi dữ liệu tới Google Sheets qua Apps Script
        fetch(SURVEY_GOOGLE_SHEET_URL, {
          method: 'POST',
          mode: 'no-cors', // Tránh lỗi CORS từ Google Apps Script
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: formData
        })
        .then(() => {
          submitBtn.textContent = originalBtnText;
          submitBtn.disabled = false;
          openPopup();
          surveyForm.reset();
        })
        .catch(error => {
          console.error('Lỗi khi gửi khảo sát:', error);
          submitBtn.textContent = originalBtnText;
          submitBtn.disabled = false;
          openPopup();
          surveyForm.reset();
        });
      }
    });
  }
  
  /* ==========================================================================
     SIMPLE CHATBOT WIDGET (loads `sales_script.md` and serves quick replies)
     ========================================================================== */
  (function initChatbot(){
    const ROOT = document.getElementById('chatbot-root');
    if (!ROOT) return;

    // Build DOM
    const chatWindow = document.createElement('div');
    chatWindow.className = 'chat-window';
    chatWindow.style.display = 'none';

    chatWindow.innerHTML = `
      <div class="chat-header">Global Connect Academy - Tư vấn nhanh</div>
      <div class="chat-messages" id="chatMessages"></div>
      <div class="quick-label">Gợi ý nhanh</div>
      <div class="quick-replies" id="quickReplies"></div>
      <div class="chat-input" id="chatInputArea">
        <input type="text" id="chatInput" placeholder="Gõ tin nhắn... (ví dụ: Học thử, Phí, Thời gian)">
        <button class="send-btn" id="chatSend">Gửi</button>
      </div>
      <div class="chat-actions">
        <button class="link-btn" id="registerBtn">ĐĂNG KÝ HỌC THỬ</button>
        <button class="link-btn" id="closeChatBtn" style="background:#ccc;color:#111">Đóng</button>
      </div>
    `;

    const toggle = document.createElement('button');
    toggle.className = 'chat-toggle';
    toggle.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 3C7.03 3 3 6.58 3 11C3 13.09 3.88 15.01 5.38 16.46L5 21L9.05 19.12C10.02 19.41 11 19.58 12 19.58C16.97 19.58 21 16 21 11C21 6.58 16.97 3 12 3Z" fill="white"/></svg>';

    ROOT.appendChild(chatWindow);
    ROOT.appendChild(toggle);

    const messagesEl = chatWindow.querySelector('#chatMessages');
    const repliesEl = chatWindow.querySelector('#quickReplies');
    const registerBtn = chatWindow.querySelector('#registerBtn');
    const closeChatBtn = chatWindow.querySelector('#closeChatBtn');

    let scriptData = null;
    let openedOnce = false;
    let nextFaqIndex = 0;

    function addMessage(role, text){
      const el = document.createElement('div');
      el.className = 'msg ' + (role === 'bot' ? 'bot' : 'user');
      el.textContent = text;
      messagesEl.appendChild(el);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function renderQuickReplies(faqs){
      repliesEl.innerHTML = '';
      const topFaqs = faqs.slice(nextFaqIndex, nextFaqIndex + 3);
      topFaqs.forEach((f, idx) => {
        const btn = document.createElement('button');
        btn.textContent = (idx+1) + '. ' + f.q.replace(/\?.*$/,'?');
        btn.addEventListener('click', () => handleQuickReply(f));
        repliesEl.appendChild(btn);
      });
      // Primary action
      const primary = document.createElement('button');
      primary.className = 'primary';
      primary.textContent = 'Tư vấn & Đăng ký';
      primary.addEventListener('click', () => {
        addMessage('user', 'Mình muốn đăng ký học thử');
        setTimeout(()=> addMessage('bot', 'Tuyệt chị ơi! Em gửi link đăng ký ngay nhé.'), 400);
        setTimeout(()=> {
          const target = document.getElementById('registration');
          if (target) target.scrollIntoView({behavior:'smooth', block:'center'});
        }, 800);
      });
      repliesEl.appendChild(primary);
    }

    function advanceQuickReplies(){
      if (!scriptData || !scriptData.faqs) return;
      nextFaqIndex += 3;
      if (nextFaqIndex >= scriptData.faqs.length){
        repliesEl.innerHTML = '';
        const done = document.createElement('div');
        done.style.color = '#5e6b73';
        done.style.fontSize = '0.9rem';
        done.style.padding = '10px';
        done.textContent = 'Em đã gửi hết gợi ý rồi, chị có thể gõ thêm câu hỏi hoặc nhấn Đăng ký nhé.';
        repliesEl.appendChild(done);
        return;
      }
      renderQuickReplies(scriptData.faqs);
    }

    function handleQuickReply(faq){
      repliesEl.innerHTML = '';
      addMessage('user', faq.q);
      setTimeout(()=> addMessage('bot', faq.a), 500);
      setTimeout(advanceQuickReplies, 600);
    }

    function normalize(text){
      return text.toLowerCase().replace(/[.,!?\-–]/g,'').trim();
    }

    function findBestFaqMatch(input){
      if (!scriptData || !scriptData.faqs) return null;
      const words = normalize(input).split(/\s+/).filter(Boolean);
      let best = null;
      let bestScore = 0;
      scriptData.faqs.forEach(f => {
        const q = normalize(f.q);
        const qWords = q.split(/\s+/);
        let score = 0;
        words.forEach(w => { if (qWords.includes(w)) score++; });
        if (score > bestScore) { bestScore = score; best = f; }
      });
      return bestScore > 0 ? best : null;
    }

    // handle typed input
    const chatInput = chatWindow.querySelector('#chatInput');
    const chatSend = chatWindow.querySelector('#chatSend');
    function handleUserSend(){
      const text = chatInput.value.trim();
      if (!text) return;
      addMessage('user', text);
      chatInput.value = '';
      // check intent keywords for register
      const low = text.toLowerCase();
      if (low.includes('đăng ký') || low.includes('đăng kí') || low.includes('muốn học') || low.includes('mua')){
        setTimeout(()=> addMessage('bot', 'Tuyệt chị ơi! Nếu chị muốn đăng ký, em sẽ dẫn tới form đăng ký học thử.'), 400);
        // after reply, scroll to registration when user clicks register button
      } else {
        const match = findBestFaqMatch(text);
        if (match) {
          setTimeout(()=> addMessage('bot', match.a), 500);
        } else {
          setTimeout(()=> addMessage('bot', 'Em chưa rõ lắm, chị thử chọn câu hỏi bên dưới hoặc để lại tên + số Zalo em hỗ trợ cụ thể nhé.'), 500);
        }
        setTimeout(advanceQuickReplies, 600);
      }
    }

    chatSend.addEventListener('click', handleUserSend);
    chatInput.addEventListener('keypress', (e)=>{ if (e.key === 'Enter') handleUserSend(); });

    function parseSalesScript(md){
      const result = { greeting: '', faqs: [] };
      // greeting
      const gStart = md.indexOf('## 1. Câu chào khách');
      const gNext = md.indexOf('## 2.', gStart);
      if (gStart >=0 && gNext>gStart) {
        result.greeting = md.slice(gStart, gNext).replace(/## 1\. Câu chào khách\s*/i, '').trim();
      }
      // FAQs
      const qStart = md.indexOf('## 2.');
      const qNext = md.indexOf('## 3.', qStart);
      const qBlock = (qStart>=0 && qNext>qStart) ? md.slice(qStart, qNext) : '';
      const qaRegex = /\d+\. \*\*(.+?)\*\*([\s\S]*?)(?=\n\d+\. \*\*|$)/g;
      let m;
      while ((m = qaRegex.exec(qBlock)) !== null) {
        const q = m[1].trim();
        const rest = m[2];
        const ansMatch = rest.match(/-\s*([\s\S]*?)(?=\n\s*\n|$)/);
        const a = ansMatch ? ansMatch[1].trim().replace(/\n\s+/g,' ') : rest.trim().replace(/\n\s+/g,' ');
        result.faqs.push({q, a});
      }
      return result;
    }

    function loadScriptAndStart(){
      if (scriptData) return Promise.resolve(scriptData);
      return fetch('sales_script.md').then(r=>r.text()).then(md=>{
        scriptData = parseSalesScript(md);
        return scriptData;
      }).catch(err=>{
        console.error('Không tải được sales_script.md', err);
        // fallback: small defaults
        scriptData = { greeting: 'Chào chị, em là Anh Thư. Em tư vấn tiếng Anh cho bé 5-6 tuổi nhé.', faqs: [] };
        return scriptData;
      });
    }

    function openChat(){
      chatWindow.style.display = 'flex';
      toggle.style.display = 'none';
      if (!openedOnce) {
        loadScriptAndStart().then(data=>{
          addMessage('bot', data.greeting || 'Chào chị, em là Anh Thư. Em tư vấn tiếng Anh cho bé 5-6 tuổi nhé.');
          if (data.faqs && data.faqs.length) renderQuickReplies(data.faqs);
          openedOnce = true;
        });
      }
    }

    toggle.addEventListener('click', () => {
      if (chatWindow.style.display === 'none') {
        openChat();
      }
    });

    openChat();

    closeChatBtn.addEventListener('click', ()=>{
      chatWindow.style.display = 'none';
      toggle.style.display = 'flex';
    });

    registerBtn.addEventListener('click', ()=>{
      const target = document.getElementById('registration');
      if (target) target.scrollIntoView({behavior:'smooth', block:'center'});
    });

  })();

});
