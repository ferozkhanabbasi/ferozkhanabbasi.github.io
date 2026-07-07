document.getElementById('year').textContent = new Date().getFullYear();

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', isOpen);
});

navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

/* Scroll reveal */
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);
revealEls.forEach((el) => revealObserver.observe(el));

/* Typewriter */
const typewriterEl = document.getElementById('typewriter');
const roles = [
  'AI Engineer',
  'LLM & RAG Specialist',
  'Agentic AI Architect',
  'Computer Vision Engineer',
  'NLP Practitioner'
];

if (typewriterEl) {
  if (prefersReducedMotion) {
    typewriterEl.textContent = roles[0];
  } else {
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const tick = () => {
      const current = roles[roleIndex];
      if (!deleting) {
        charIndex++;
        typewriterEl.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          setTimeout(tick, 1600);
          return;
        }
        setTimeout(tick, 65);
      } else {
        charIndex--;
        typewriterEl.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          setTimeout(tick, 300);
          return;
        }
        setTimeout(tick, 35);
      }
    };
    tick();
  }
}

/* Count-up stats */
const statNums = document.querySelectorAll('.stat-num[data-target]');
const countObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      countObserver.unobserve(el);

      if (prefersReducedMotion) {
        el.textContent = target + suffix;
        return;
      }

      const duration = 1400;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  },
  { threshold: 0.6 }
);
statNums.forEach((el) => countObserver.observe(el));

/* Spotlight hover effect on cards */
const spotlightCards = document.querySelectorAll('.project-card, .skill-card');
spotlightCards.forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty('--mx', x + '%');
    card.style.setProperty('--my', y + '%');
  });
});

/* Neural network canvas background (hero) */
const canvas = document.getElementById('neuralCanvas');
if (canvas && !prefersReducedMotion) {
  const ctx = canvas.getContext('2d');
  const hero = canvas.parentElement;
  let width, height, particles;
  let mouse = { x: null, y: null };
  let rafId;

  const PARTICLE_COLOR = 'rgba(190, 200, 255, 0.8)';
  const LINE_COLOR = 'rgba(124, 92, 255, 0.35)';

  function resize() {
    width = canvas.width = hero.clientWidth;
    height = canvas.height = hero.clientHeight;
    const count = Math.min(90, Math.max(30, Math.floor((width * height) / 18000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.8 + 1
    }));
  }

  function step() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = PARTICLE_COLOR;
      ctx.fill();
    });

    const linkDist = 140;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i];
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < linkDist) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = LINE_COLOR;
          ctx.globalAlpha = 1 - dist / linkDist;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      if (mouse.x !== null) {
        const dx = particles[i].x - mouse.x;
        const dy = particles[i].y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 160) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.4)';
          ctx.globalAlpha = 1 - dist / 160;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }

    rafId = requestAnimationFrame(step);
  }

  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  hero.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else {
      rafId = requestAnimationFrame(step);
    }
  });

  resize();
  step();
}

/* Ask Feroz chatbot (rule-based, fully client-side, no API key) */
(function () {
  const chatbot = document.getElementById('chatbot');
  const toggle = document.getElementById('chatbotToggle');
  const panel = document.getElementById('chatbotPanel');
  const messagesEl = document.getElementById('chatbotMessages');
  const chipsEl = document.getElementById('chatbotChips');
  const form = document.getElementById('chatbotForm');
  const input = document.getElementById('chatbotInput');

  const knowledgeBase = [
    {
      keywords: ['hire', 'available', 'freelance', 'rate', 'price', 'budget', 'cost', 'job', 'opportunity', 'work with'],
      response: "Feroz is open to full-time roles, consulting, and freelance AI/ML projects. Best way to start: email ferozabbasi1999@gmail.com or check his Fiverr profile (4.6★, 75 reviews)."
    },
    {
      keywords: ['skill', 'expertise', 'tech', 'stack', 'tools', 'know', 'good at'],
      response: "Core skills: LLMs, RAG, Agentic AI (CrewAI, LangGraph, AutoGen, LangChain), Computer Vision, NLP, and vector databases (Pinecone, Weaviate, Milvus, Qdrant) — plus Python, PyTorch, TensorFlow, FastAPI, AWS and Docker."
    },
    {
      keywords: ['experience', 'work history', 'career', 'companies', 'worked at', 'job history'],
      response: "Feroz is currently AI Engineer at Ficiali (2020–present), leading a 10+ engineer team. Earlier roles: Data Science Consultant at NOVA Wallet, Data Analyst at Techwisely, Software Developer at Universal Information System, plus 6+ years freelancing on Fiverr."
    },
    {
      keywords: ['project', 'built', 'made', 'portfolio', 'work sample', 'case study'],
      response: "Highlights include MAYASAN (voice-first AI agent), ICAST (AI interior design), a stock forecasting system, and 39+ delivered Fiverr projects spanning computer vision, RAG, and full-stack apps. Scroll to the Projects section to see them all."
    },
    {
      keywords: ['education', 'degree', 'university', 'study', 'school'],
      response: "Feroz holds a BS in Computer Science from FAST-NUCES, Karachi, focused on Computer Vision, Deep Learning, Data Science and AI."
    },
    {
      keywords: ['contact', 'email', 'phone', 'reach', 'linkedin', 'github'],
      response: "You can reach Feroz at ferozabbasi1999@gmail.com, +92 304 1346726, or on LinkedIn/GitHub (@ferozkhanabbasi). There's also a contact form at the bottom of this page."
    },
    {
      keywords: ['fiverr', 'rating', 'review', 'reputation'],
      response: "Feroz has a 4.6★ rating from 75 reviews on Fiverr, with 39 delivered projects across ML, computer vision, RAG and automation gigs."
    },
    {
      keywords: ['location', 'based', 'where', 'country', 'city', 'timezone'],
      response: "Feroz is based in Karachi, Pakistan, and works with clients globally across time zones."
    },
    {
      keywords: ['rag', 'retrieval', 'vector'],
      response: "Feroz builds production RAG pipelines using Pinecone, Weaviate, Milvus and Qdrant for real-time context retrieval and long-term agent memory — see the MAYASAN project for an example."
    },
    {
      keywords: ['computer vision', 'cv', 'yolo', 'detection', 'segmentation', 'image'],
      response: "Feroz has shipped object detection/segmentation systems (YOLOv5, Mask R-CNN), face recognition, and sports/fitness analytics — check ICAST, FaceQuest and Fome.ai in the projects list."
    },
    {
      keywords: ['agent', 'agentic', 'crewai', 'langgraph', 'autogen', 'automation'],
      response: "Feroz designs multi-agent systems with CrewAI, LangGraph and AutoGen, plus n8n automation and WhatsApp/API chatbot integrations for business workflows."
    },
    {
      keywords: ['hello', 'hi', 'hey', 'yo'],
      response: "Hey! I'm a small rule-based assistant trained on Feroz's resume. Ask me about his skills, experience, projects, or how to get in touch."
    },
    {
      keywords: ['thanks', 'thank you', 'appreciate', 'cool', 'great', 'nice'],
      response: "You're welcome! Feel free to reach out to Feroz directly at ferozabbasi1999@gmail.com if you'd like to talk further."
    },
    {
      keywords: ['who are you', 'what are you', 'bot', 'robot', 'real'],
      response: "I'm a lightweight, rule-based FAQ assistant built directly into this site — no external API, so nothing to leak or abuse. I just match your question against a small knowledge base about Feroz."
    }
  ];

  const fallback = "I'm not sure about that one — but you can ask about Feroz's skills, experience, projects, education, or how to contact him. Or email him directly at ferozabbasi1999@gmail.com.";

  const quickReplies = [
    { label: 'Skills?', query: 'What are your skills?' },
    { label: 'Experience?', query: 'Tell me about your experience' },
    { label: 'Hire you?', query: 'Are you available for hire?' },
    { label: 'Contact?', query: 'How can I contact you?' }
  ];

  function findResponse(text) {
    const lower = text.toLowerCase();
    let best = null;
    let bestScore = 0;
    knowledgeBase.forEach((entry) => {
      const score = entry.keywords.reduce((acc, kw) => acc + (lower.includes(kw) ? 1 : 0), 0);
      if (score > bestScore) {
        bestScore = score;
        best = entry;
      }
    });
    return best ? best.response : fallback;
  }

  function addMessage(text, sender) {
    const el = document.createElement('div');
    el.className = 'msg ' + (sender === 'user' ? 'msg-user' : 'msg-bot');
    el.textContent = text;
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function showTyping() {
    const el = document.createElement('div');
    el.className = 'msg-typing';
    el.id = 'typingIndicator';
    el.innerHTML = '<span></span><span></span><span></span>';
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function hideTyping() {
    const el = document.getElementById('typingIndicator');
    if (el) el.remove();
  }

  function handleUserMessage(text) {
    if (!text.trim()) return;
    addMessage(text, 'user');
    showTyping();
    const delay = prefersReducedMotion ? 50 : 500 + Math.random() * 400;
    setTimeout(() => {
      hideTyping();
      addMessage(findResponse(text), 'bot');
    }, delay);
  }

  function renderChips() {
    chipsEl.innerHTML = '';
    quickReplies.forEach((qr) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = qr.label;
      btn.addEventListener('click', () => handleUserMessage(qr.query));
      chipsEl.appendChild(btn);
    });
  }

  let initialized = false;
  function initChat() {
    if (initialized) return;
    initialized = true;
    addMessage("Hi, I'm Feroz's assistant. Ask me anything about his skills, experience, or projects!", 'bot');
    renderChips();
  }

  toggle.addEventListener('click', () => {
    const isOpen = chatbot.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', isOpen);
    if (isOpen) {
      initChat();
      input.focus();
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value;
    input.value = '';
    handleUserMessage(text);
  });
})();
