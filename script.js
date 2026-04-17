const canvas = document.getElementById("circuitCanvas");
const ctx = canvas ? canvas.getContext("2d") : null;
const logoElement = document.getElementById("centerLogo");
const blob3 = document.querySelector(".blob3");

if (canvas && ctx) { // Only run animation if canvas exists
// Cinematic Intro Lock - Prevent scroll initially while animation runs
document.body.style.overflow = "hidden";

// Caching DOM elements for performance
const heroLeftDom = document.querySelector(".hero-left");
const mobileMockupDom = document.querySelector(".mobile-mockup");
const navDom = document.querySelector("nav");
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let blobX = mouseX;
let blobY = mouseY;

window.addEventListener("mousemove", (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

let width, height;
let resizeTimeout;

function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  createPaths();
}
window.addEventListener("resize", () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(resize, 150); // Debounce
});

const paths = [];
const chipSize = 120; // حجم المعالج المركزي

function createPaths() {
  paths.length = 0;
  const cx = width / 2;
  const cy = height / 2;

  // عدد الخطوط التفرعية من كل جهة
  const pinsPerSide = 8;
  const spacing = chipSize / (pinsPerSide + 1);

  // توليد خطوط لكل جهة
  for (let i = 1; i <= pinsPerSide; i++) {
    generatePath(
      { x: cx - chipSize / 2 + i * spacing, y: cy - chipSize / 2 },
      { x: 0, y: -1 },
      "vertical",
    );
    generatePath(
      { x: cx - chipSize / 2 + i * spacing, y: cy + chipSize / 2 },
      { x: 0, y: 1 },
      "vertical",
    );
    generatePath(
      { x: cx - chipSize / 2, y: cy - chipSize / 2 + i * spacing },
      { x: -1, y: 0 },
      "horizontal",
    );
    generatePath(
      { x: cx + chipSize / 2, y: cy - chipSize / 2 + i * spacing },
      { x: 1, y: 0 },
      "horizontal",
    );
  }
}

function generatePath(startPoint, dir, axis) {
  let points = [startPoint];
  let curX = startPoint.x;
  let curY = startPoint.y;

  // الجزء الأول مستقيم قريب
  let l1 = 20 + Math.random() * 40;
  curX += dir.x * l1;
  curY += dir.y * l1;
  points.push({ x: curX, y: curY });

  // الجزء الثاني انحناء معتدل ليصنع تفرعات فنية
  let turnDir = Math.random() < 0.5 ? -1 : 1;
  let l2 = 30 + Math.random() * 80;
  if (axis === "vertical") {
    curX += turnDir * l2;
  } else {
    curY += turnDir * l2;
  }
  points.push({ x: curX, y: curY });

  // الجزء الثالث يمتد لمسافة متوسطة ليكون شكلاً جميلاً حول المعالج كالصورة تماماً
  let l3 = 50 + Math.random() * 150;
  curX += dir.x * l3;
  curY += dir.y * l3;
  points.push({ x: curX, y: curY });

  // نعكس النقاط لتأتي من الخارج إلى الداخل
  points.reverse();

  // حساب أطوال المسار بدقة لضمان نعومة الحركة
  let totalLength = 0;
  let lengths = [];
  for (let i = 0; i < points.length - 1; i++) {
    let p1 = points[i];
    let p2 = points[i + 1];
    let dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    lengths.push(dist);
    totalLength += dist;
  }

  paths.push({ points, lengths, totalLength });
}



// إعدادات الأنيميشن البطيء والناعم
const travelDuration = 5000; // مسار الضوء تم إبطاؤه جداً ليأخذ 15 ثانية لزحف درامي هادئ جداً
const fadeDuration = 3000; // التوهج عند الوصول للمركز يستغرق 3 ثوان ليندمج بدون وميض أو توقف مفاجئ
let startTime = Date.now();
let phase = "travel"; // الحالات: 'travel' للزحف -> 'fade' للمزج -> 'static' للاستقرار النهائي

// دالة مبسطة للانتقال اللوني الناعم
function lerp(start, end, amt) {
  return (1 - amt) * start + amt * end;
}

function drawChip(cx, cy, powerLevel) {
  ctx.save();
  ctx.translate(cx, cy);

  // مكونات الألوان الأساسية
  // خلفية المعالج
  let r1 = 10,
    g1 = 25,
    b1 = 47; // 0a192f
  let r2 = 13,
    g2 = 40,
    b2 = 71; // 0d2847

  ctx.fillStyle = `rgb(${lerp(r1, r2, powerLevel)}, ${lerp(g1, g2, powerLevel)}, ${lerp(b1, b2, powerLevel)})`;
  ctx.shadowColor = "#00ffff";
  ctx.shadowBlur = 40 * powerLevel; // التوهج يزداد تدريجياً

  // خطوط المعالج
  let rs1 = 26,
    gs1 = 54,
    bs1 = 93; // 1a365d
  let rs2 = 0,
    gs2 = 255,
    bs2 = 255; // 00ffff
  ctx.strokeStyle = `rgb(${lerp(rs1, rs2, powerLevel)}, ${lerp(gs1, gs2, powerLevel)}, ${lerp(bs1, bs2, powerLevel)})`;
  ctx.lineWidth = 2;
  ctx.fillRect(-chipSize / 2, -chipSize / 2, chipSize, chipSize);
  ctx.strokeRect(-chipSize / 2, -chipSize / 2, chipSize, chipSize);

  // المربع الداخلي ليكون خلفية داكنة صافية للوجو الأخطبوط، لكي يبرز اللوجو ولا يتداخل معه شيء
  let innerSize = chipSize * 0.65; // كبرناه قليلاً ليستوعب اللوجو الأخطبوط بشكل أوضح
  ctx.fillStyle = `rgb(5, 10, 20)`; // لون داكن طوال الوقت
  ctx.shadowBlur = 0; // بدون إضاءة لكي تخرج الإضاءة من الأخطبوط نفسه
  ctx.fillRect(-innerSize / 2, -innerSize / 2, innerSize, innerSize);

  // تم إزالة مركز النور القديم لأن مساحته بالكامل صارت لظهور الأخطبوط المضيء

  ctx.restore();
}

function animate() {
  ctx.clearRect(0, 0, width, height); // جعل الكانفاس شفاف عشان الضباب اللي وراه يبان

  let now = Date.now();
  let elapsed = now - startTime;

  let progress = 0;
  let powerLevel = 0;

  // تحديد المرحلة التي نحن بها وحساب نسب التوهج
  if (elapsed < travelDuration) {
    progress = elapsed / travelDuration;
    powerLevel = 0;
    phase = "travel";
  } else if (elapsed < travelDuration + fadeDuration) {
    progress = 1.0;
    // تأثير التلاشي ناعم جداً
    powerLevel = (elapsed - travelDuration) / fadeDuration;
    phase = "fade";
  } else {
    progress = 1.0;
    powerLevel = 1.0;
    phase = "static";
  }

  // ربط ظهور النص والموبايل والناف بتوهج المركز (عند وصول الطاقة لـ 30%)
  if (powerLevel > 0.3) {
    if (heroLeftDom) heroLeftDom.classList.add("revealed");
    if (mobileMockupDom) mobileMockupDom.classList.add("revealed");
    if (navDom) navDom.classList.add("revealed");
    document.body.style.overflow = "auto"; // Unlock Scroll!
  } else {
    if (heroLeftDom) heroLeftDom.classList.remove("revealed");
    if (mobileMockupDom) mobileMockupDom.classList.remove("revealed");
    if (navDom) navDom.classList.remove("revealed");
  }

  const cx = width / 2;
  const cy = height / 2;

  for (let path of paths) {
    // 1. رسم المسار الخلفي المظلم بالكامل كقاعدة
    ctx.beginPath();
    ctx.moveTo(path.points[0].x, path.points[0].y);
    for (let i = 1; i < path.points.length; i++) {
      ctx.lineTo(path.points[i].x, path.points[i].y);
    }
    ctx.strokeStyle = "#112240";
    ctx.lineWidth = 2;
    ctx.stroke();

    // 2. رسم المسار المضيء فوقه بسلاسة تامة
    let targetDist =
      phase === "travel" ? progress * path.totalLength : path.totalLength;

    ctx.beginPath();
    ctx.moveTo(path.points[0].x, path.points[0].y);
    let tempD = 0;
    let head = path.points[0];

    for (let i = 0; i < path.lengths.length; i++) {
      if (tempD + path.lengths[i] <= targetDist) {
        ctx.lineTo(path.points[i + 1].x, path.points[i + 1].y);
        tempD += path.lengths[i];
      } else {
        let ratio = (targetDist - tempD) / path.lengths[i];
        let p1 = path.points[i];
        let p2 = path.points[i + 1];
        head = {
          x: p1.x + (p2.x - p1.x) * ratio,
          y: p1.y + (p2.y - p1.y) * ratio,
        };
        ctx.lineTo(head.x, head.y);
        break;
      }
    }

    // ستايل النيون
    ctx.strokeStyle = "#00e5ff";
    // التوهج حول المسار يزداد بنعومة لندمج المنظر بعد الوصول
    ctx.shadowColor = "#00e5ff";
    ctx.shadowBlur = 10 + 10 * powerLevel;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // رسم النقاط على الدوائر (رأس النور والعقدة الخارجية)
    if (phase === "travel") {
      // أثناء السريان: رسم رأس الطاقة المتقدم
      ctx.beginPath();
      ctx.arc(head.x, head.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "#00ffff";
      ctx.shadowBlur = 20;
      ctx.fill();
      ctx.shadowBlur = 0;

      // رسم نقطة صغيرة زرقاء عند بداية المسار في حافة الدائرة الخارجي
      ctx.beginPath();
      ctx.arc(path.points[0].x, path.points[0].y, 3, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0, 229, 255, 0.2)";
      ctx.fill();
    } else {
      // عندما يصل للمركز: رأس الطاقة المتقدم يظل عند المعالج المركز ويتلاشى (يُمتص) بنعومة
      let endNode = path.points[path.points.length - 1];
      if (powerLevel < 1) {
        // ارسمه أثناء التلاشي ويختفي عندما يكتمل توهج المركز
        ctx.beginPath();
        ctx.arc(endNode.x, endNode.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${1 - powerLevel})`;
        ctx.shadowColor = "#00ffff";
        ctx.shadowBlur = 20 * (1 - powerLevel);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // العقدة الخارجية للمسار تصبح نقطة زرقاء متوهجة فقط لضيف شكل نايس
      ctx.beginPath();
      ctx.arc(path.points[0].x, path.points[0].y, 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 229, 255, ${0.4 + 0.4 * powerLevel})`;
      ctx.fill();
    }
  }

  // رسم المركز
  drawChip(cx, cy, powerLevel);

  // التحكم في إضاءة الأخطبوط وتوهجه بناءً على طاقة المركز
  if (logoElement) {
    // نحسب الإضاءة والألوان لتتفاعل بسلاسة مع نسبة الطاقة (powerLevel)
    // يبدأ بـ 30 سطوع (مظلم) ويصبح 100% ساطع عند اكتمال الطاقة
    let brightness = 30 + 70 * powerLevel;
    // يبدأ بـ 80 درجة لون رمادي (باهت) ويعود إلى 0 (ألوان كاملة طبيعية)
    let grayscale = 80 - 80 * powerLevel;

    if (powerLevel > 0) {
      // إضافة توهج (Drop Shadow) مذهل للنيون السماوي
      let blurAmount = 20 * powerLevel;
      logoElement.style.filter = `brightness(${brightness}%) grayscale(${grayscale}%) drop-shadow(0 0 ${blurAmount}px rgba(0, 229, 255, ${powerLevel}))`;
    } else {
      // خمول تام بدون توهج النيون
      logoElement.style.filter = `brightness(${brightness}%) grayscale(${grayscale}%) drop-shadow(0 0 0px rgba(0,0,0,0))`;
    }
  }

  // سحابة الضباب الثالثة تتبع الماوس بنعومة للتفاعل
  if (blob3) {
    blobX += (mouseX - blobX) * 0.03;
    blobY += (mouseY - blobY) * 0.03;
    blob3.style.transform = `translate3d(${blobX - width / 2}px, ${blobY - height / 2}px, 0)`;
  }

  // استمرار طلب الإطارات بشكل دائم لضمان استمرار تفاعل الضباب مع الماوس
  requestAnimationFrame(animate);
}

// تهيئة الكانفاس
resize();
requestAnimationFrame(animate);
} // End if(canvas && ctx)

// Portfolio Filtering Logic & Pagination
document.addEventListener("DOMContentLoaded", () => {
  const filterButtons = document.querySelectorAll(".filter-btn:not(#loadMoreBtn):not(#showLessBtn)");
  const portfolioItems = Array.from(document.querySelectorAll(".portfolio-item"));
  const loadMoreBtn = document.getElementById("loadMoreBtn");
  const showLessBtn = document.getElementById("showLessBtn");
  
  let currentFilter = "all";
  let itemsLimit = 8;
  const initialLimit = 8;

  function updateGallery() {
    let visibleCount = 0;
    let matchingItemsCount = 0;

    portfolioItems.forEach((item) => {
      // Check if it matches the filter
      if (currentFilter === "all" || item.classList.contains(currentFilter)) {
        matchingItemsCount++;
        if (visibleCount < itemsLimit) {
          item.classList.remove("hidden");
          visibleCount++;
        } else {
          item.classList.add("hidden");
        }
      } else {
        item.classList.add("hidden");
      }
    });

    // Handle "Show More" Button Visibility
    if (loadMoreBtn) {
        if (matchingItemsCount > itemsLimit) {
          loadMoreBtn.style.display = "inline-block";
        } else {
          loadMoreBtn.style.display = "none";
        }
    }

    // Handle "Show Less" Button Visibility
    if (showLessBtn) {
        if (itemsLimit > initialLimit) {
            showLessBtn.style.display = "inline-block";
        } else {
            showLessBtn.style.display = "none";
        }
    }
  }

  // Initial load
  updateGallery();

  // Filter Buttons Click
  if (filterButtons.length > 0) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        currentFilter = btn.getAttribute("data-filter");
        itemsLimit = initialLimit; // Reset limit on tab change
        updateGallery();
      });
    });
  }

  // Load More Button Click
  if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", () => {
        itemsLimit += 8;
        updateGallery();
      });
  }

  // Show Less Button Click
  if (showLessBtn) {
    showLessBtn.addEventListener("click", () => {
        itemsLimit = initialLimit;
        updateGallery();
        // Scroll back to portfolio top for better UX
        document.getElementById('portfolio').scrollIntoView({ behavior: 'smooth' });
    });
  }

  // About Agency Terminal Typing Effect
    const terminalText = document.querySelector(".typed-text");
    if (!terminalText) return;

    const textToType = "Octo Link is an innovative new digital agency ready to disrupt the market. We combine ultra-modern web development with sharp, data-driven marketing to push boundaries. We don't just follow trends; we create them.\\n\\n> Initiating Protocol...\\n> Loading Cyber Assets...\\n> Ready to innovate.";
    
    let index = 0;
    let isTypingStarted = false;

    function typeLine() {
        if (index < textToType.length) {
            if (textToType.charAt(index) === '\\' && textToType.charAt(index + 1) === 'n') {
                terminalText.innerHTML += "<br>";
                index += 2;
            } else {
                terminalText.innerHTML += textToType.charAt(index);
                index++;
            }
            setTimeout(typeLine, 30); // Typing speed
        }
    }

    // Use Intersection Observer to start typing only when section is visible
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !isTypingStarted) {
                isTypingStarted = true;
                setTimeout(typeLine, 500); // Small delay before typing starts
            }
        });
    }, { threshold: 0.5 });

    const aboutSection = document.getElementById("about");
    if (aboutSection) {
        observer.observe(aboutSection);
    }
});



// ── Contact: Radar Canvas Animation ──────────────────────
(function initRadar() {
  var radarCanvas = document.getElementById('radarCanvas');
  if (!radarCanvas) return;
  var rCtx = radarCanvas.getContext('2d');
  var rW, rH, sweepAngle = 0, radarRunning = false;
  var blips = [];

  function sizeRadar() {
    rW = radarCanvas.width  = radarCanvas.offsetWidth;
    rH = radarCanvas.height = radarCanvas.offsetHeight;
  }

  function getRadarCenter() {
    var circleEl = document.querySelector('.radar-circle');
    if (!circleEl || rW < 768) return null;
    var sectionRect = radarCanvas.getBoundingClientRect();
    var circleRect  = circleEl.getBoundingClientRect();
    return {
      cx: circleRect.left - sectionRect.left + circleRect.width  / 2,
      cy: circleRect.top  - sectionRect.top  + circleRect.height / 2,
      r : circleRect.width / 2 - 4
    };
  }

  function spawnBlip(cx, cy, r) {
    var angle = Math.random() * Math.PI * 2;
    var dist  = r * (0.25 + Math.random() * 0.6);
    blips.push({ x: cx + Math.cos(angle)*dist, y: cy + Math.sin(angle)*dist,
      age: 0, maxAge: 90 + Math.floor(Math.random()*70), size: 1.5 + Math.random()*2 });
  }

  function drawRadarFrame() {
    rCtx.clearRect(0, 0, rW, rH);
    var info = getRadarCenter();
    if (!info) { requestAnimationFrame(drawRadarFrame); return; }
    var cx = info.cx, cy = info.cy, r = info.r;

    [1, 0.67, 0.34].forEach(function(ratio, i) {
      rCtx.beginPath();
      rCtx.arc(cx, cy, r * ratio, 0, Math.PI * 2);
      rCtx.strokeStyle = 'rgba(0,229,255,' + (0.06 + i * 0.04) + ')';
      rCtx.lineWidth = 1;
      rCtx.stroke();
    });

    var trailLen = Math.PI * 0.75, steps = 50;
    for (var i = 0; i < steps; i++) {
      var ratio = i / steps;
      var angle = sweepAngle - trailLen * (1 - ratio);
      rCtx.beginPath();
      rCtx.moveTo(cx, cy);
      rCtx.arc(cx, cy, r, angle - trailLen / steps, angle);
      rCtx.lineTo(cx, cy);
      rCtx.fillStyle = 'rgba(0,229,255,' + (0.18 * ratio * ratio) + ')';
      rCtx.fill();
    }

    rCtx.beginPath();
    rCtx.moveTo(cx, cy);
    rCtx.lineTo(cx + Math.cos(sweepAngle)*r, cy + Math.sin(sweepAngle)*r);
    rCtx.strokeStyle = 'rgba(0,229,255,0.9)';
    rCtx.lineWidth = 1.5;
    rCtx.shadowColor = '#00e5ff';
    rCtx.shadowBlur = 6;
    rCtx.stroke();
    rCtx.shadowBlur = 0;

    rCtx.beginPath();
    rCtx.arc(cx, cy, 3, 0, Math.PI * 2);
    rCtx.fillStyle = '#00e5ff';
    rCtx.shadowColor = '#00e5ff';
    rCtx.shadowBlur = 10;
    rCtx.fill();
    rCtx.shadowBlur = 0;

    for (var j = blips.length - 1; j >= 0; j--) {
      var b = blips[j]; b.age++;
      var life = b.age / b.maxAge;
      var alpha = life < 0.2 ? life / 0.2 : 1 - (life - 0.2) / 0.8;
      rCtx.beginPath();
      rCtx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
      rCtx.fillStyle = 'rgba(0,229,255,' + Math.max(0, alpha) + ')';
      rCtx.shadowColor = '#00e5ff'; rCtx.shadowBlur = 7;
      rCtx.fill(); rCtx.shadowBlur = 0;
      if (b.age >= b.maxAge) blips.splice(j, 1);
    }

    sweepAngle += 0.018;
    if (sweepAngle >= Math.PI * 2) {
      sweepAngle -= Math.PI * 2;
      if (Math.random() > 0.2) spawnBlip(cx, cy, r);
    }
    requestAnimationFrame(drawRadarFrame);
  }

  var contactSection = document.getElementById('contact');
  if (contactSection) {
    var radarObs = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting && !radarRunning) {
          radarRunning = true; sizeRadar(); drawRadarFrame();
        }
      });
    }, { threshold: 0.1 });
    radarObs.observe(contactSection);
  }

  var pingDisplay = document.getElementById('pingDisplay');
  if (pingDisplay) {
    setInterval(function() {
      pingDisplay.textContent = (18 + Math.floor(Math.random() * 55)) + 'ms';
    }, 2000);
  }

  window.addEventListener('resize', sizeRadar);
})();

// ── Contact Form: Submit & Reset ────────────────────────────
document.addEventListener('DOMContentLoaded', function() {
  var form      = document.getElementById('contactForm');
  var btn       = document.getElementById('qtTransmitBtn');
  var successEl = document.getElementById('qtSuccess');
  var resetBtn  = document.getElementById('qtReset');
  var btnLabel  = btn ? btn.querySelector('.qt-btn-lbl') : null;
  if (!form || !btn || !btnLabel) return;

  var steps = ['ENCODING DATA', 'ENCRYPTING', 'TRANSMITTING'];

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    btn.classList.add('qt-loading');
    var step = 0;
    btnLabel.textContent = steps[step];
    var interval = setInterval(function() {
      step++;
      if (step < steps.length) {
        btnLabel.textContent = steps[step];
      } else {
        clearInterval(interval);
        if (successEl) successEl.classList.add('active');
      }
    }, 700);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', function() {
      if (successEl) successEl.classList.remove('active');
      form.reset();
      btn.classList.remove('qt-loading');
      btnLabel.textContent = 'INITIATE TRANSMISSION';
    });
  }
});
