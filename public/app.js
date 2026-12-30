const $ = id => document.getElementById(id);
const T = {
  en: { title:"PaperBridge", tagline:"A letter shouldn't be a wall. Fold it into a way forward.",
    start:"Explain my letter", s1:"refugees returned to Syria since Dec 2024",
    s2:"Syrian refugees still in neighbouring countries", s3:"people still displaced inside Syria",
    source:"Source: UNHCR figures via UN News, 8 December 2026", h2:"Show us your letter",
    privacy:"Demo only: use made-up letters. Google may review uploads and use them to improve its products.",
    upload:"Take or choose a photo", demo:"Try a sample", wait:"Reading your letter…",
    error:"Sorry, that didn't work. Please try again.", help:"Please show this letter to a caseworker or legal aid before acting.",
    todo:"What to do", proof:"From your letter", read:"Read aloud", cal:"Add reminder", due:"Deadline: ",
    disclaimer:"PaperBridge can make mistakes. It is not legal advice." },
  ar: { title:"جسر الورق", tagline:"الرسالة لا يجب أن تكون جدارًا، بل طريقًا إلى الأمام.",
    start:"اشرح رسالتي", s1:"لاجئ عادوا إلى سوريا منذ كانون الأول 2024",
    s2:"لاجئ سوري ما زالوا في دول الجوار", s3:"نازح داخل سوريا",
    source:"المصدر: أرقام المفوضية عبر أخبار الأمم المتحدة، 8 كانون الأول 2026", h2:"أرنا رسالتك",
    privacy:"للتجربة فقط: استخدم رسائل وهمية. قد تراجع Google الملفات المرفوعة وتستخدمها لتحسين منتجاتها.",
    upload:"التقط أو اختر صورة", demo:"جرّب مثالًا", wait:"نقرأ رسالتك…",
    error:"عذرًا، لم ينجح الأمر. حاول مرة أخرى.", help:"اعرض هذه الرسالة على مرشد اجتماعي أو مساعدة قانونية قبل أي تصرف.",
    todo:"ما عليك فعله", proof:"من نص رسالتك", read:"اقرأ بصوت عالٍ", cal:"أضف تذكيرًا", due:"الموعد النهائي: ",
    disclaimer:"قد يخطئ الموقع، وهو لا يقدم استشارة قانونية." },
};
let lang = "en", current = null;

function translate() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-t]").forEach(el => el.textContent = T[lang][el.dataset.t]);
  $("lang").textContent = lang === "en" ? "العربية" : "English";
}
$("lang").onclick = () => {
  lang = lang === "en" ? "ar" : "en";
  translate();
  $("result").hidden = true;
  speechSynthesis?.cancel();
};

function list(id, items) {
  $(id).replaceChildren(...(items || []).map(text => {
    const li = document.createElement("li");
    const bdi = document.createElement("bdi");
    bdi.textContent = text;
    li.append(bdi);
    return li;
  }));
}

function show(data) {
  current = data;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(data.deadline) ? data.deadline : null;
  $("summary").textContent = data.summary;
  list("actions", data.actions);
  list("evidence", data.evidence);
  $("deadline").textContent = date
    ? T[lang].due + new Date(date + "T12:00:00").toLocaleDateString(
        lang === "ar" ? "ar-SY-u-nu-latn" : "en-US", { dateStyle: "long" })
    : "";
  $("cal").hidden = !date;
  $("help").hidden = !data.getHelp;
  $("result").hidden = false;
  $("result").scrollIntoView();
}

$("photo").onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  $("status").textContent = T[lang].wait;
  $("result").hidden = true;
  try {
    const img = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = img.width * scale;
    c.height = img.height * scale;
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const res = await fetch("/api/explain", {
      method: "POST",
      body: JSON.stringify({ lang, image: c.toDataURL("image/jpeg", 0.85).split(",")[1] }),
    });
    if (!res.ok) throw new Error();
    show(await res.json());
    $("status").textContent = "";
  } catch {
    $("status").textContent = T[lang].error;
  }
  e.target.value = "";
};

$("demo").onclick = () => show(lang === "en"
  ? { summary:"Sample: your child's school invites you to a meeting.", actions:["Reply to confirm","Ask for an Arabic interpreter"],
      deadline:"2027-01-20", evidence:["Please confirm your attendance by January 20, 2027."], getHelp:false }
  : { summary:"مثال: مدرسة طفلك تدعوك إلى اجتماع.", actions:["أرسل تأكيد الحضور","اطلب مترجمًا للعربية"],
      deadline:"2027-01-20", evidence:["Please confirm your attendance by January 20, 2027."], getHelp:false });

$("read").onclick = () => {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance([current.summary, ...(current.actions || [])].join(". "));
  u.lang = lang === "ar" ? "ar-SA" : "en-US";
  speechSynthesis.speak(u);
};

$("cal").onclick = () => {
  const day = current.deadline.replaceAll("-", "");
  const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//PaperBridge//EN","BEGIN:VEVENT",
    `UID:${Date.now()}@paperbridge`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`,
    `DTSTART;VALUE=DATE:${day}`, "SUMMARY:PaperBridge letter deadline",
    "END:VEVENT","END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type:"text/calendar" }));
  a.download = "deadline.ics";
  a.click();
};

// Animated paper bridge
const cv = $("sky"), x = cv.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let W, H;
function size() {
  W = cv.clientWidth; H = cv.clientHeight;
  cv.width = W * devicePixelRatio; cv.height = H * devicePixelRatio;
  x.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  if (still) draw(9000);
}
function shape(color, pts) {
  x.fillStyle = color; x.beginPath();
  pts.forEach(p => x.lineTo(...p));
  x.fill();
}
function draw(t) {
  x.clearRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    x.fillStyle = `rgba(246,239,224,${0.3 + 0.3 * Math.sin(t / 900 + i)})`;
    x.fillRect((i * 137) % W, (i * 89) % (H * 0.6), 2, 2);
  }
  for (let i = 0; i < 6; i++) {
    x.strokeStyle = "rgba(120,170,200,.25)"; x.beginPath();
    for (let px = 0; px <= W; px += 12)
      x.lineTo(px, H * 0.84 + i * 18 + Math.sin(px / 60 + t / 700 + i) * 5);
    x.stroke();
  }
  const n = 24, w = W / n;
  for (let i = 0; i < n; i++) {
    const p = Math.max(0, Math.min(1, (t - i * 180) / 900));
    if (!p) continue;
    const ease = 1 - (1 - p) ** 3;
    const y = H * 0.82 - Math.sin((i + 0.5) / n * Math.PI) * H * 0.16 - (1 - ease) * H * 0.4;
    const l = i * w, m = l + w / 2;
    x.globalAlpha = ease;
    shape("#f6efe0", [[l, y], [m, y - 10], [m, y + 14], [l, y + 22]]);
    shape("#d8cbb0", [[m, y - 10], [l + w, y], [l + w, y + 22], [m, y + 14]]);
  }
  x.globalAlpha = 1;
  if (!still) requestAnimationFrame(draw);
}
addEventListener("resize", size);
translate();
size();
if (!still) requestAnimationFrame(draw);
