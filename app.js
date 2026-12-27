const STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "have",
  "in", "is", "it", "of", "on", "or", "that", "the", "this", "to", "was", "were",
  "will", "with", "you", "your", "we", "our", "their", "they", "them", "who",
  "what", "when", "where", "which", "while", "about", "across", "after", "all",
  "also", "any", "both", "can", "into", "more", "most", "must", "new", "not",
  "other", "over", "role", "such", "team", "than", "through", "up", "using",
  "within", "work", "working", "years", "year", "experience", "strong", "ability",
  "skills", "skill", "required", "preferred", "plus", "looking", "candidate",
  "join", "company", "responsibilities", "requirements", "qualifications",
  "including", "well", "etc", "high", "good", "excellent", "knowledge", "job",
  "description", "position", "help", "support", "build", "make", "day", "per",
  "building", "familiarity", "hands-on", "proficiency", "workflows"
]);

const KNOWN_SKILLS = [
  "python", "sql", "excel", "power bi", "power query", "dax", "tableau", "looker",
  "javascript", "typescript", "react", "next.js", "nextjs", "vue", "angular",
  "node.js", "express", "html", "css", "tailwind", "git", "github", "gitlab",
  "docker", "kubernetes", "aws", "azure", "gcp", "postgresql", "mysql", "sqlite",
  "mongodb", "redis", "pandas", "numpy", "scipy", "matplotlib", "seaborn",
  "scikit-learn", "tensorflow", "pytorch", "machine learning", "deep learning",
  "nlp", "llm", "data analysis", "data visualization", "business intelligence",
  "etl", "elt", "dbt", "airflow", "spark", "kafka", "snowflake", "bigquery",
  "redshift", "databricks", "api", "rest", "graphql", "agile", "scrum", "kanban",
  "jira", "confluence", "notion", "figma", "ci/cd", "github actions", "linux",
  "bash", "terraform", "statistics", "a/b testing", "forecasting", "kpi",
  "communication", "leadership", "problem solving", "project management",
  "stakeholder management", "cross-functional", "mentoring", "r", "java",
  "c++", "c#", "go", "rust", "php", "ruby", "swift", "kotlin", "flutter",
  "sas", "spss", "salesforce", "hubspot", "google analytics", "ga4", "seo"
];

const SAMPLE_RESUME = `Aarav Nair
Data Analyst | Python, SQL, Power BI, Excel

Summary
Detail-oriented Data Analyst with 2+ years of experience transforming raw datasets into executive dashboards and actionable insights.

Skills
Python, Pandas, NumPy, SQL, PostgreSQL, Excel, Power BI, Tableau, Data Visualization, ETL, Git, GitHub, A/B Testing, Statistics, Communication

Experience
Junior Data Analyst — Analytics Studio
- Automated weekly reporting pipelines using Python and SQL, saving 12 hours per week.
- Built 8 interactive Power BI dashboards tracking retention, reducing churn by 14%.
- Conducted A/B testing on onboarding flows across 25,000+ users, increasing conversion by 9%.`;

const SAMPLE_JD = `Data Analyst (Product & Growth)
Requirements:
- Strong proficiency in SQL (PostgreSQL/BigQuery), Python (Pandas, NumPy), and Excel.
- Experience building dashboards in Power BI, Tableau, or Looker.
- Familiarity with ETL pipelines, dbt, and Snowflake is a plus.
- Hands-on experience with A/B testing, statistics, and data visualization.
- Strong communication and stakeholder management skills.
- Experience with Git and Agile workflows preferred.`;

const els = {
  resumeInput: document.getElementById("resumeInput"),
  jdInput: document.getElementById("jdInput"),
  customKeywords: document.getElementById("customKeywords"),
  resumeFile: document.getElementById("resumeFile"),
  jdFile: document.getElementById("jdFile"),
  resumeCount: document.getElementById("resumeCount"),
  jdCount: document.getElementById("jdCount"),
  analyzeBtn: document.getElementById("analyzeBtn"),
  clearBtn: document.getElementById("clearBtn"),
  sampleBtn: document.getElementById("sampleBtn"),
  themeBtn: document.getElementById("themeBtn"),
  resultsSection: document.getElementById("resultsSection"),
  gaugeRing: document.getElementById("gaugeRing"),
  overallScore: document.getElementById("overallScore"),
  scoreLabel: document.getElementById("scoreLabel"),
  verdictTitle: document.getElementById("verdictTitle"),
  verdictDesc: document.getElementById("verdictDesc"),
  skillsScore: document.getElementById("skillsScore"),
  skillsBar: document.getElementById("skillsBar"),
  keywordScore: document.getElementById("keywordScore"),
  keywordBar: document.getElementById("keywordBar"),
  impactCount: document.getElementById("impactCount"),
  impactBar: document.getElementById("impactBar"),
  matchedBadge: document.getElementById("matchedBadge"),
  missingBadge: document.getElementById("missingBadge"),
  matchedList: document.getElementById("matchedList"),
  missingList: document.getElementById("missingList"),
  suggestionsList: document.getElementById("suggestionsList"),
  copyBtn: document.getElementById("copyBtn"),
  downloadBtn: document.getElementById("downloadBtn")
};

let lastReportText = "";

function countWords(text) {
  const words = text.trim().match(/\S+/g);
  return words ? words.length : 0;
}

function updateCounts() {
  els.resumeCount.textContent = `${countWords(els.resumeInput.value)} words`;
  els.jdCount.textContent = `${countWords(els.jdInput.value)} words`;
}

function normalize(text) {
  return text.toLowerCase().replace(/[^a-z0-9+.#/\s-]/g, " ");
}

function cleanToken(raw) {
  return raw
    .replace(/^[^a-z0-9+#]+/i, "")
    .replace(/[^a-z0-9+#]+$/i, "")
    .trim();
}

function extractTerms(text) {
  const normalized = normalize(text);
  const rawTokens = normalized.split(/\s+/);
  const freq = new Map();

  for (const raw of rawTokens) {
    const cleaned = cleanToken(raw);
    if (!cleaned) continue;

    // Preserve known slash terms like ci/cd and a/b; split others like postgresql/bigquery
    const parts = cleaned === "ci/cd" || cleaned === "a/b"
      ? [cleaned]
      : cleaned.split("/").map(cleanToken).filter(Boolean);

    for (const token of parts) {
      if (token.length < 2 || STOPWORDS.has(token)) continue;
      if (/^\d+$/.test(token)) continue;
      freq.set(token, (freq.get(token) || 0) + 1);
    }
  }
  return freq;
}

function containsPhrase(normalizedText, phrase) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
  return pattern.test(normalizedText);
}

function parseCustomKeywords(raw) {
  if (!raw) return [];
  return [...new Set(
    raw
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length >= 2)
  )];
}

function countImpactSignals(text) {
  const pattern = /(?:[$£€₹]\s?\d[\d,]*(?:\.\d+)?\s*[kKmMbB]?|\b\d[\d,]*(?:\.\d+)?\s*(?:%|\+|x(?=\s|[,.;:!?)]|$)|hours?|hrs?|days?|weeks?|months?|years?)(?=\s|[,.;:!?)]|$))/gi;
  return text.match(pattern) || [];
}

function analyze(resumeText, jdText, customRaw = "") {
  const normResume = normalize(resumeText);
  const normJD = normalize(jdText);

  const customSkills = parseCustomKeywords(customRaw);
  const skillPool = [...new Set([...KNOWN_SKILLS, ...customSkills])];

  const jdSkills = skillPool.filter((skill) => containsPhrase(normJD, skill) || customSkills.includes(skill));
  const matchedSkills = jdSkills.filter((skill) => containsPhrase(normResume, skill));
  const missingSkills = jdSkills.filter((skill) => !containsPhrase(normResume, skill));

  // Build set of individual words already covered by matched/missing multi-word skills
  const skillWords = new Set();
  for (const skill of jdSkills) {
    for (const w of skill.split(/\s+/)) {
      const cleaned = cleanToken(w);
      if (cleaned) skillWords.add(cleaned);
    }
  }

  const jdFreq = extractTerms(jdText);
  const resumeFreq = extractTerms(resumeText);

  const topJDTerms = [...jdFreq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([term]) => term);

  const matchedTerms = topJDTerms.filter((t) => resumeFreq.has(t));
  const missingTerms = topJDTerms.filter((t) => !resumeFreq.has(t));

  const skillsPct = jdSkills.length > 0 ? (matchedSkills.length / jdSkills.length) * 100 : 100;
  const keywordPct = topJDTerms.length > 0 ? (matchedTerms.length / topJDTerms.length) * 100 : 0;

  const overallPct = jdSkills.length > 0
    ? Math.round(skillsPct * 0.6 + keywordPct * 0.4)
    : Math.round(keywordPct);

  const impactMatches = countImpactSignals(resumeText);

  const matchedCombined = [
    ...new Set([
      ...matchedSkills,
      ...matchedTerms.filter((t) => !matchedSkills.includes(t) && !skillWords.has(t))
    ])
  ];

  const missingCombined = [
    ...new Set([
      ...missingSkills,
      ...missingTerms.filter((t) => !missingSkills.includes(t) && !skillWords.has(t) && !resumeFreq.has(t))
    ])
  ];

  return {
    overallPct,
    skillsPct: Math.round(skillsPct),
    keywordPct: Math.round(keywordPct),
    impactCount: impactMatches.length,
    impactExamples: impactMatches.slice(0, 6),
    matched: matchedCombined.slice(0, 35),
    missing: missingCombined.slice(0, 30),
    missingSkills,
    jdSkillsCount: jdSkills.length,
    resumeWords: countWords(resumeText)
  };
}

function renderChips(container, items, className, emptyText) {
  container.innerHTML = "";
  if (!items.length) {
    const span = document.createElement("span");
    span.className = "subtitle";
    span.textContent = emptyText;
    container.appendChild(span);
    return;
  }
  for (const item of items) {
    const chip = document.createElement("span");
    chip.className = `chip ${className}`;
    chip.textContent = item;
    container.appendChild(chip);
  }
}

function buildSuggestions(res) {
  const tips = [];
  if (res.missingSkills.length > 0) {
    tips.push(`Add relevant missing skills naturally in your Skills or Experience section: ${res.missingSkills.slice(0, 6).join(", ")}.`);
  } else if (res.jdSkillsCount > 0) {
    tips.push("All detected core skills from the job description already appear in your resume.");
  }

  if (res.impactCount < 3) {
    tips.push("Include at least 3–5 quantified achievements (percentages, revenue/time saved, user counts) to strengthen impact.");
  } else {
    tips.push(`Great job using measurable impact (${res.impactCount} quantified signals detected: ${res.impactExamples.join(", ")}).`);
  }

  if (res.resumeWords < 150) {
    tips.push("Your resume text looks brief. Consider adding more project outcomes and role-specific context.");
  } else if (res.resumeWords > 900) {
    tips.push("Your resume text is quite long. Trim less relevant details so key matches stand out faster.");
  }

  if (res.overallPct >= 80) {
    tips.push("Your resume aligns strongly with this role — tailor your top summary sentence to mirror the job title and you are ready to apply.");
  } else if (res.overallPct >= 55) {
    tips.push("You have a solid foundation. Updating 2–3 bullet points with the missing keywords above can push this above 80%.");
  } else {
    tips.push("Focus on rewriting your summary and top project bullets to better reflect the exact terminology in the job description.");
  }
  return tips;
}

function renderResults(res) {
  els.resultsSection.classList.remove("hidden");

  const circumference = 2 * Math.PI * 52;
  const offset = circumference * (1 - res.overallPct / 100);
  els.gaugeRing.style.strokeDashoffset = offset.toFixed(2);

  let color = "var(--danger)";
  let verdict = "Needs Tailoring";
  let desc = "Several key terms from the job description are missing from your resume.";
  if (res.overallPct >= 80) {
    color = "var(--success)";
    verdict = "Strong Match";
    desc = "Your resume closely mirrors the skills and language required for this role.";
  } else if (res.overallPct >= 55) {
    color = "var(--warning)";
    verdict = "Moderate Match";
    desc = "Good overlap, with a few targeted edits that can boost your ATS fit.";
  }

  els.gaugeRing.style.stroke = color;
  els.overallScore.textContent = `${res.overallPct}%`;
  els.verdictTitle.textContent = verdict;
  els.verdictDesc.textContent = desc;

  els.skillsScore.textContent = `${res.skillsPct}%`;
  els.skillsBar.style.width = `${res.skillsPct}%`;
  els.skillsBar.style.background = res.skillsPct >= 75 ? "var(--success)" : res.skillsPct >= 50 ? "var(--warning)" : "var(--danger)";

  els.keywordScore.textContent = `${res.keywordPct}%`;
  els.keywordBar.style.width = `${res.keywordPct}%`;

  const impactPct = Math.min(100, res.impactCount * 20);
  els.impactCount.textContent = `${res.impactCount} found`;
  els.impactBar.style.width = `${impactPct}%`;
  els.impactBar.style.background = impactPct >= 60 ? "var(--success)" : "var(--warning)";

  els.matchedBadge.textContent = res.matched.length;
  els.missingBadge.textContent = res.missing.length;
  renderChips(els.matchedList, res.matched, "chip-match", "No matching keywords found yet.");
  renderChips(els.missingList, res.missing, "chip-miss", "No major missing keywords detected.");

  const tips = buildSuggestions(res);
  els.suggestionsList.innerHTML = "";
  for (const tip of tips) {
    const li = document.createElement("li");
    li.textContent = tip;
    els.suggestionsList.appendChild(li);
  }

  lastReportText = [
    `Resume Match Analyzer Report (v1.1.0)`,
    `=====================================`,
    `Overall Match Score: ${res.overallPct}% (${verdict})`,
    `Key Skills Match: ${res.skillsPct}%`,
    `Keyword Coverage: ${res.keywordPct}%`,
    `Quantified Impact Signals: ${res.impactCount}`,
    ``,
    `Matched Keywords (${res.matched.length}):`,
    res.matched.join(", ") || "None",
    ``,
    `Missing Keywords (${res.missing.length}):`,
    res.missing.join(", ") || "None",
    ``,
    `Recommendations:`,
    ...tips.map((t, i) => `${i + 1}. ${t}`)
  ].join("\n");

  els.resultsSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function handleFileUpload(inputEl, targetTextarea) {
  inputEl.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      targetTextarea.value = String(reader.result || "");
      updateCounts();
    };
    reader.readAsText(file);
  });
}

els.resumeInput.addEventListener("input", updateCounts);
els.jdInput.addEventListener("input", updateCounts);
handleFileUpload(els.resumeFile, els.resumeInput);
handleFileUpload(els.jdFile, els.jdInput);

els.analyzeBtn.addEventListener("click", () => {
  const resume = els.resumeInput.value.trim();
  const jd = els.jdInput.value.trim();
  if (!resume || !jd) {
    alert("Please paste both your resume and the job description first.");
    return;
  }
  renderResults(analyze(resume, jd, els.customKeywords.value));
});

els.sampleBtn.addEventListener("click", () => {
  els.resumeInput.value = SAMPLE_RESUME;
  els.jdInput.value = SAMPLE_JD;
  els.customKeywords.value = "";
  updateCounts();
  renderResults(analyze(SAMPLE_RESUME, SAMPLE_JD, ""));
});

els.clearBtn.addEventListener("click", () => {
  els.resumeInput.value = "";
  els.jdInput.value = "";
  els.customKeywords.value = "";
  updateCounts();
  els.resultsSection.classList.add("hidden");
  lastReportText = "";
});

els.themeBtn.addEventListener("click", () => {
  const root = document.documentElement;
  const isLight = root.getAttribute("data-theme") === "light";
  root.setAttribute("data-theme", isLight ? "dark" : "light");
  els.themeBtn.textContent = isLight ? "☀️ Light" : "🌙 Dark";
});

els.copyBtn.addEventListener("click", async () => {
  if (!lastReportText) return;
  try {
    await navigator.clipboard.writeText(lastReportText);
    const old = els.copyBtn.textContent;
    els.copyBtn.textContent = "Copied!";
    setTimeout(() => (els.copyBtn.textContent = old), 1500);
  } catch {
    alert("Could not copy automatically. Use Download .txt instead.");
  }
});

els.downloadBtn.addEventListener("click", () => {
  if (!lastReportText) return;
  const blob = new Blob([lastReportText], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "resume-match-report.txt";
  a.click();
  URL.revokeObjectURL(url);
});

updateCounts();
