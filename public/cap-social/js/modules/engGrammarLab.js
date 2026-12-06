/**
 * 英語文法邏輯圖解與聽寫／造句即時校正實驗室（engGrammarLab.js）
 * 匯出：
 *   EngSentenceDiagramWidget, EngGrammarLab, evaluateEnglishWriting
 * 規範：純靜態 ES6 模組、零 Inline CSS、零 <style>、零 Emoji、純 SVG 與語意化 DOM、繁體中文（台灣）
 */

import { engAudio } from "./engAudio.js";
import { getIconSvg } from "../components/icons.js";

const SVG_NS = "http://www.w3.org/2000/svg";

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) {
      el.setAttribute(k, String(v));
    }
  }
  return el;
}

function createHtmlEl(tag, className = "", text = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== "") el.textContent = text;
  return el;
}

/* ==========================================================================
 * 規則式英語寫作校正引擎（拼字 Levenshtein + 格式 + 核心文法 + 台式英文診斷）
 * ========================================================================== */

const COMMON_MISSPELLINGS = {
  becuase: "because",
  beacuse: "because",
  bcause: "because",
  tommorow: "tomorrow",
  tomorow: "tomorrow",
  recieve: "receive",
  beleive: "believe",
  definately: "definitely",
  seperate: "separate",
  libary: "library",
  techer: "teacher",
  teachar: "teacher",
  studnet: "student",
  studen: "student",
  engilsh: "English",
  english: "English",
  freind: "friend",
  beutiful: "beautiful",
  beautifull: "beautiful",
  importent: "important",
  diffrent: "different",
  exersice: "exercise",
  enviroment: "environment",
  resturant: "restaurant",
  langauge: "language",
  grammer: "grammar",
  dictionery: "dictionary",
  homeworke: "homework",
  intresting: "interesting",
  intersting: "interesting",
  febuary: "February",
  wedensday: "Wednesday",
  tuseday: "Tuesday",
  thrusday: "Thursday",
  alot: "a lot",
  cant: "can't",
  dont: "don't",
  doesnt: "doesn't",
  didnt: "didn't",
  isnt: "isn't",
  arent: "aren't",
  wasnt: "wasn't",
  werent: "weren't",
  wont: "won't",
  im: "I'm"
};

const AN_VOWEL_SOUND_WORDS = new Set([
  "apple", "apples", "ant", "ants", "actor", "actress", "artist", "aunt",
  "egg", "eggs", "elephant", "elephants", "eraser", "erasers", "email", "exam",
  "example", "exercise", "english", "evening", "hour", "hours", "honest",
  "honor", "idea", "ideas", "island", "ice", "important", "interesting",
  "old", "older", "oldest", "onion", "orange", "oranges", "owl", "oven",
  "umbrella", "umbrellas", "uncle", "uncles", "unusual", "ugly", "easy",
  "early", "airplane", "airport", "animal", "answer", "apartment", "arm"
]);

const CONSONANT_SOUND_U_WORDS = new Set([
  "university", "uniform", "unit", "union", "unique", "useful", "useless",
  "user", "usual", "european", "one", "once"
]);

const SINGULAR_THIRD_SUBJECTS = new Set([
  "he", "she", "it", "this", "that", "everyone", "everybody", "someone",
  "somebody", "anyone", "anybody", "no one", "nobody"
]);

const SINGULAR_NOUN_HINTS = new Set([
  "father", "mother", "dad", "mom", "sister", "brother", "teacher", "student",
  "friend", "boy", "girl", "man", "woman", "dog", "cat", "bus", "train",
  "classmate", "doctor", "cousin", "uncle", "aunt", "school", "book", "movie"
]);

const PLURAL_SUBJECTS = new Set(["we", "they", "you", "these", "those"]);

const BASE_VERBS_REQUIRING_S = new Set([
  "like", "love", "hate", "want", "need", "have", "go", "come", "eat", "drink",
  "play", "study", "read", "write", "speak", "talk", "walk", "run", "watch",
  "look", "live", "work", "make", "take", "give", "get", "know", "think",
  "feel", "hope", "help", "try", "use", "buy", "sell", "teach", "learn",
  "sleep", "wake", "wear", "enjoy", "visit", "check", "clean", "wash", "cook",
  "ride", "drive", "fly", "swim", "sing", "dance", "draw", "bring", "carry"
]);

const IRREGULAR_PAST_TOKENS = new Set([
  "went", "ate", "saw", "took", "came", "made", "gave", "got", "had", "did",
  "was", "were", "bought", "brought", "taught", "thought", "caught", "wrote",
  "rode", "drove", "spoke", "broke", "chose", "fell", "felt", "found", "flew",
  "forgot", "grew", "heard", "held", "kept", "knew", "left", "lost", "met",
  "paid", "ran", "said", "sent", "sat", "slept", "spent", "stood", "swam",
  "told", "understood", "woke", "wore", "won"
]);

/**
 * 計算兩個字串的 Levenshtein 編輯距離
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
function levenshtein(a, b) {
  const s1 = String(a || "").toLowerCase();
  const s2 = String(b || "").toLowerCase();
  const m = s1.length;
  const n = s2.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function tokenizeWords(sentence) {
  const cleaned = String(sentence || "")
    .replace(/[“”]/g, "\"")
    .replace(/[‘’]/g, "'")
    .trim();
  if (!cleaned) return [];
  return cleaned
    .split(/\s+/)
    .map((raw) => {
      const bare = raw.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, "");
      return {
        raw,
        bare,
        lower: bare.toLowerCase()
      };
    })
    .filter((t) => t.raw.length > 0);
}

/**
 * 透過 LCS 對齊使用者句子與參考解答，產出逐字差異與拼字誤差配對
 * @param {Array} userTokens
 * @param {Array} refTokens
 */
function alignSentenceTokens(userTokens, refTokens) {
  const m = userTokens.length;
  const n = refTokens.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (userTokens[i].lower && userTokens[i].lower === refTokens[j].lower) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const rawOps = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (userTokens[i].lower && userTokens[i].lower === refTokens[j].lower) {
      rawOps.push({ type: "match", user: userTokens[i], ref: refTokens[j] });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rawOps.push({ type: "extra", user: userTokens[i] });
      i += 1;
    } else {
      rawOps.push({ type: "missing", ref: refTokens[j] });
      j += 1;
    }
  }
  while (i < m) {
    rawOps.push({ type: "extra", user: userTokens[i] });
    i += 1;
  }
  while (j < n) {
    rawOps.push({ type: "missing", ref: refTokens[j] });
    j += 1;
  }

  // 合併相鄰的 extra + missing，檢查是否為拼字誤差（typo）
  const normalizedDiff = [];
  const spellingFindings = [];
  let idx = 0;
  while (idx < rawOps.length) {
    const cur = rawOps[idx];
    if (cur.type === "match") {
      normalizedDiff.push({ token: cur.ref.raw, status: "match" });
      idx += 1;
      continue;
    }

    // 收集一段連續的 extra 與 missing 區塊
    const extras = [];
    const missings = [];
    while (idx < rawOps.length && rawOps[idx].type !== "match") {
      if (rawOps[idx].type === "extra") extras.push(rawOps[idx].user);
      else missings.push(rawOps[idx].ref);
      idx += 1;
    }

    const usedMissing = new Set();
    for (const ex of extras) {
      let bestMatchIdx = -1;
      let bestDist = Infinity;
      for (let k = 0; k < missings.length; k += 1) {
        if (usedMissing.has(k)) continue;
        const cand = missings[k];
        if (!ex.lower || !cand.lower) continue;
        const dist = levenshtein(ex.lower, cand.lower);
        const maxAllowed = cand.lower.length <= 4 ? 1 : 2;
        if (dist <= maxAllowed && dist < bestDist) {
          bestDist = dist;
          bestMatchIdx = k;
        }
      }
      if (bestMatchIdx >= 0) {
        usedMissing.add(bestMatchIdx);
        const target = missings[bestMatchIdx];
        normalizedDiff.push({ token: `${ex.bare || ex.raw} → ${target.bare || target.raw}`, status: "typo" });
        spellingFindings.push({ found: ex.bare || ex.raw, expected: target.bare || target.raw });
      } else {
        normalizedDiff.push({ token: ex.raw, status: "extra" });
      }
    }

    for (let k = 0; k < missings.length; k += 1) {
      if (!usedMissing.has(k)) {
        normalizedDiff.push({ token: missings[k].raw, status: "missing" });
      }
    }
  }

  return { normalizedDiff, spellingFindings };
}

/**
 * 規則式英語寫作／聽寫校正與建議引擎
 * @param {string} userText
 * @param {Object} [promptSpec]
 * @returns {{
 *   score: number,
 *   passed: boolean,
 *   issues: Array<{ severity: 'error'|'warning'|'tip', code: string, messageZh: string, suggestionZh: string }>,
 *   normalizedDiff: Array<{ token: string, status: 'match'|'typo'|'missing'|'extra' }>,
 *   bestReference: string
 * }}
 */
export function evaluateEnglishWriting(userText, promptSpec = {}) {
  const raw = String(userText ?? "");
  const trimmed = raw.trim();
  const issues = [];

  if (trimmed.length < 2) {
    return {
      score: 0,
      passed: false,
      issues: [
        {
          severity: "error",
          code: "empty_input",
          messageZh: "尚未輸入英文內容。",
          suggestionZh: "請試著先寫出主詞與動詞，完成句子後再送出檢查。"
        }
      ],
      normalizedDiff: [],
      bestReference: ""
    };
  }

  const pushIssue = (severity, code, messageZh, suggestionZh) => {
    if (!issues.some((it) => it.code === code && it.messageZh === messageZh)) {
      issues.push({ severity, code, messageZh, suggestionZh });
    }
  };

  // 1. 格式檢查：多餘空白、句首大寫、句尾標點、獨立小寫 i
  if (/\s{2,}/.test(trimmed)) {
    pushIssue(
      "tip",
      "fmt_extra_space",
      "句子中出現連續多個空白字元。",
      "英文單字之間保留一個半形空白即可，版面會更整齊。"
    );
  }

  if (/^[a-z]/.test(trimmed)) {
    pushIssue(
      "warning",
      "fmt_cap_start",
      "英文句首第一個字母尚未大寫。",
      `建議將句首的「${trimmed[0]}」改為大寫「${trimmed[0].toUpperCase()}」。`
    );
  }

  if (!/[.!?]$/.test(trimmed)) {
    pushIssue(
      "warning",
      "fmt_end_punct",
      "句尾缺少標點符號（句點 .、問號 ? 或驚嘆號 !）。",
      "完整英文句尾必須加上標點符號；疑問句請用 ?，陳述句請用 .。"
    );
  }

  if (/(?:^|\s)i(?:\s|[.,!?]|$)/.test(trimmed)) {
    pushIssue(
      "error",
      "fmt_lowercase_i",
      "第一人稱主詞「I」寫成了小寫 i。",
      "英語中代表「我」的 I 無論出現在句首或句中都必須大寫。"
    );
  }

  // 2. 常見錯字字典比對
  const userTokens = tokenizeWords(trimmed);
  for (const tok of userTokens) {
    const fixed = COMMON_MISSPELLINGS[tok.lower];
    if (fixed && tok.bare !== fixed) {
      pushIssue(
        "error",
        `spell_dict_${tok.lower}`,
        `疑似常見拼字誤差：「${tok.bare}」。`,
        `建議拼寫為「${fixed}」，可先唸出音節再核對字母順序。`
      );
    }
  }

  // 3. 冠詞 a / an 與母音音素診斷
  const lowerSentence = trimmed.toLowerCase();
  const articleRegex = /\b(a|an)\s+([a-z]+)/gi;
  let artMatch;
  while ((artMatch = articleRegex.exec(trimmed)) !== null) {
    const art = artMatch[1].toLowerCase();
    const nextWord = artMatch[2].toLowerCase();
    const startsVowelSound =
      AN_VOWEL_SOUND_WORDS.has(nextWord) ||
      (/^[aeio]/.test(nextWord) && !CONSONANT_SOUND_U_WORDS.has(nextWord)) ||
      (/^u/.test(nextWord) && !CONSONANT_SOUND_U_WORDS.has(nextWord));

    if (art === "a" && startsVowelSound) {
      pushIssue(
        "error",
        `art_an_${nextWord}`,
        `冠詞誤用：「a ${artMatch[2]}」後接字以母音發音開頭。`,
        `請將「a ${artMatch[2]}」改為「an ${artMatch[2]}」（例如 an hour, an apple）。`
      );
    } else if (art === "an" && !startsVowelSound && (CONSONANT_SOUND_U_WORDS.has(nextWord) || /^[^aeiou]/.test(nextWord))) {
      pushIssue(
        "error",
        `art_a_${nextWord}`,
        `冠詞誤用：「an ${artMatch[2]}」後接字以子音發音開頭。`,
        `請將「an ${artMatch[2]}」改為「a ${artMatch[2]}」（如 a university, a book）。`
      );
    }
  }

  // 4. be 動詞與主詞人稱／單複數一致性診斷
  for (let idx = 0; idx < userTokens.length - 1; idx += 1) {
    const cur = userTokens[idx].lower;
    const nxt = userTokens[idx + 1].lower;
    const prev = idx > 0 ? userTokens[idx - 1].lower : "";

    if (cur === "i" && (nxt === "is" || nxt === "are")) {
      pushIssue(
        "error",
        "sv_i_be",
        `主詞 I 後方搭配了「${userTokens[idx + 1].bare}」。`,
        "現在式第一人稱單數 I 必須搭配 am（I am ...），過去式則搭配 was。"
      );
    }
    if ((SINGULAR_THIRD_SUBJECTS.has(cur) || (["my", "the", "a", "this", "that"].includes(prev) && SINGULAR_NOUN_HINTS.has(cur))) && (nxt === "are" || nxt === "am" || nxt === "were")) {
      pushIssue(
        "error",
        `sv_sg_be_${cur}`,
        `單數主詞「${userTokens[idx].bare}」後方誤用了複數或第一人稱 be 動詞「${userTokens[idx + 1].bare}」。`,
        "第三人稱單數主詞現在式應搭配 is，過去式應搭配 was。"
      );
    }
    if (PLURAL_SUBJECTS.has(cur) && (nxt === "is" || nxt === "am" || nxt === "was")) {
      pushIssue(
        "error",
        `sv_pl_be_${cur}`,
        `主詞「${userTokens[idx].bare}」後方誤用了單數 be 動詞「${userTokens[idx + 1].bare}」。`,
        "you / we / they / these / those 現在式一律搭配 are，過去式搭配 were。"
      );
    }

    // 第三人稱單數現在式一般動詞漏加 s 或助動詞衝突
    if ((cur === "he" || cur === "she" || cur === "it") && BASE_VERBS_REQUIRING_S.has(nxt)) {
      const hasPastCue = /\b(yesterday|ago|last\s+\w+)\b/.test(lowerSentence);
      if (!hasPastCue) {
        pushIssue(
          "error",
          `sv_3sg_verb_${nxt}`,
          `第三人稱單數主詞「${userTokens[idx].bare}」後方接了原形動詞「${userTokens[idx + 1].bare}」。`,
          `若描述現在的事實或習慣，動詞須依規則變化（如 ${nxt === "have" ? "has" : nxt === "go" ? "goes" : `${nxt}s`}）。`
        );
      }
    }
    if ((cur === "he" || cur === "she" || cur === "it") && (nxt === "don't" || nxt === "dont")) {
      pushIssue(
        "error",
        "sv_3sg_dont",
        `第三人稱單數「${userTokens[idx].bare}」否定句誤用了 don't。`,
        "第三人稱單數現在式否定應使用 doesn't + 原形動詞。"
      );
    }
  }

  // 助動詞／情態動詞後方必須接原形動詞
  const modalAuxPattern = /\b(doesn't|didn't|don't|does|did|do|can|could|will|would|must|should|may|might)\s+([a-z]+)/gi;
  let auxMatch;
  while ((auxMatch = modalAuxPattern.exec(trimmed)) !== null) {
    const aux = auxMatch[1].toLowerCase();
    const verb = auxMatch[2].toLowerCase();
    if (verb === "to") {
      pushIssue(
        "error",
        `aux_to_${aux}`,
        `助動詞「${auxMatch[1]}」後方多加了介系詞或不定詞記號「to」。`,
        `請將「${auxMatch[1]} to」改為「${auxMatch[1]} + 原形動詞」。`
      );
    } else if (IRREGULAR_PAST_TOKENS.has(verb) || (verb.endsWith("ed") && verb.length > 4 && !["need", "feed", "seed"].includes(verb))) {
      pushIssue(
        "error",
        `aux_past_${verb}`,
        `助動詞「${auxMatch[1]}」後方接了過去式動詞「${auxMatch[2]}」。`,
        "助動詞已經承擔時態與人稱，後方動詞請還原為「原形動詞」。"
      );
    }
  }

  // 5. 時態與時間副詞衝突偵測
  if (/\b(yesterday|last\s+(?:night|week|month|year|sunday|monday)|ago)\b/.test(lowerSentence)) {
    if (/\b(am|is|are|will)\b/.test(lowerSentence)) {
      pushIssue(
        "warning",
        "tense_past_conflict",
        "句中出現過去時間副詞（如 yesterday / last ... / ago），但仍使用了現在式或未來式動詞。",
        "看到明確過去時間標記時，請檢查動詞是否已改為過去式（was / were / V-ed 或不規則過去式）。"
      );
    }
    if (/\b(have|has)\s+[a-z]+(?:ed|en)\b/.test(lowerSentence)) {
      pushIssue(
        "warning",
        "tense_pp_yesterday",
        "明確過去時間副詞（如 yesterday / ago）不可與現在完成式（have/has + Vpp）連用。",
        "過去某個明確時間點發生的動作請使用「簡單過去式」即可。"
      );
    }
  }

  // 6. 台式英文（Chinglish）高頻陷阱診斷
  const chinglishRules = [
    {
      re: /\bvery\s+(like|love|enjoy|hate|want|hope)\b/i,
      code: "ch_very_like",
      msg: "中式英文直譯：「very」不能直接修飾一般動詞（如 very like）。",
      tip: "表示「非常喜歡」，請改為「like ... very much」或「really like ...」。"
    },
    {
      re: /\b(although|though)\b[\s\S]*\bbut\b/i,
      code: "ch_although_but",
      msg: "連接詞重複：「although / though（雖然）」與「but（但是）」不可在同一個句子並用。",
      tip: "英語一個複合句只需一個連接詞，請擇一保留 Although 或保留 but。"
    },
    {
      re: /\bbecause\b[\s\S]*\bso\b/i,
      code: "ch_because_so",
      msg: "連接詞重複：「because（因為）」與「so（所以）」不可同時出現於同一句。",
      tip: "請刪除其中一個連接詞：用 Because S + V, S + V. 或 S + V, so S + V.。"
    },
    {
      re: /\b(open|close)\s+(?:the\s+|a\s+)?(light|lights|tv|television|computer|fan|radio|air conditioner)\b/i,
      code: "ch_open_light",
      msg: "電器開關動詞誤用：受中文「開燈／關電視」影響使用了 open / close。",
      tip: "電器設備的開啟與關閉請改用片語「turn on」與「turn off」。"
    },
    {
      re: /\bthere\s+(have|has|had)\b/i,
      code: "ch_there_have",
      msg: "存在句型誤用：受中文「那裡有」影響寫成 there have / there has。",
      tip: "表達「某處有某物」必須使用「there is / there are / there was / there were」。"
    },
    {
      re: /\blisten\s+(music|the music|english|songs|radio)\b/i,
      code: "ch_listen_to",
      msg: "不及物動詞漏接介系詞：listen 後方直接接了受詞。",
      tip: "請加上介系詞 to，正確寫法為「listen to music / listen to the radio」。"
    },
    {
      re: /\bgo\s+to\s+(home|here|there)\b/i,
      code: "ch_go_to_home",
      msg: "副詞前多加了介系詞 to（go to home / go to there）。",
      tip: "home、here、there 本身就是地方副詞，前方不可加 to，請改為 go home / go there。"
    },
    {
      re: /\bdiscuss\s+about\b/i,
      code: "ch_discuss_about",
      msg: "及物動詞贅字：「discuss」本身已包含「討論關於」，後方不需加 about。",
      tip: "請改為「discuss + 主題」（或使用 talk about + 主題）。"
    },
    {
      re: /\bmarry\s+with\b/i,
      code: "ch_marry_with",
      msg: "介系詞誤用：marry 為及物動詞，不可搭配 with。",
      tip: "與某人結婚請用「marry + 人」或「be / get married to + 人」。"
    },
    {
      re: /\bno\s+(like|want|have|know|need|go)\b/i,
      code: "ch_no_verb",
      msg: "否定詞誤用：不能直接用 no 否定一般動詞（如 no like）。",
      tip: "一般動詞否定請依照時態與人稱加上助動詞 don't / doesn't / didn't。"
    }
  ];

  for (const rule of chinglishRules) {
    if (rule.re.test(trimmed)) {
      pushIssue("error", rule.code, rule.msg, rule.tip);
    }
  }

  // 7. 比對參考答案與必要字詞覆蓋率
  const refCandidates = [];
  if (Array.isArray(promptSpec?.sampleAnswers)) {
    refCandidates.push(...promptSpec.sampleAnswers);
  }
  if (typeof promptSpec?.en === "string" && promptSpec.en.trim()) {
    refCandidates.push(promptSpec.en.trim());
  }
  if (typeof promptSpec?.answer === "string" && promptSpec.answer.trim()) {
    refCandidates.push(promptSpec.answer.trim());
  }

  let bestReference = "";
  let bestDiffResult = null;
  let bestMatchRatio = 0;

  if (refCandidates.length > 0) {
    let bestScoreMetric = -1;
    for (const ref of refCandidates) {
      const refTokens = tokenizeWords(ref);
      if (refTokens.length === 0) continue;
      const aligned = alignSentenceTokens(userTokens, refTokens);
      const matchedCnt = aligned.normalizedDiff.filter((d) => d.status === "match").length;
      const typoCnt = aligned.normalizedDiff.filter((d) => d.status === "typo").length;
      const ratio = (matchedCnt + typoCnt * 0.5) / Math.max(1, refTokens.length);
      if (ratio > bestScoreMetric) {
        bestScoreMetric = ratio;
        bestReference = ref;
        bestDiffResult = aligned;
        bestMatchRatio = matchedCnt / Math.max(1, refTokens.length);
      }
    }
  }

  if (bestDiffResult && bestDiffResult.spellingFindings.length > 0) {
    for (const sp of bestDiffResult.spellingFindings) {
      pushIssue(
        "error",
        `spell_ref_${sp.found.toLowerCase()}`,
        `拼字核對誤差：「${sp.found}」與目標單字拼法不同。`,
        `請確認是否應拼寫為「${sp.expected}」。`
      );
    }
  }

  const requiredKeywords = Array.isArray(promptSpec?.requiredKeywords) ? promptSpec.requiredKeywords : [];
  let keywordCoverage = 1;
  if (requiredKeywords.length > 0) {
    const missingKeywords = requiredKeywords.filter((kw) => {
      const cleanKw = String(kw || "").trim().toLowerCase();
      if (!cleanKw) return false;
      const re = new RegExp(`\\b${cleanKw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
      return !re.test(trimmed);
    });
    keywordCoverage = (requiredKeywords.length - missingKeywords.length) / requiredKeywords.length;
    if (missingKeywords.length > 0) {
      pushIssue(
        "warning",
        "missing_keywords",
        `尚未包含題目指定的必用字詞：${missingKeywords.join("、")}。`,
        `請試著將 ${missingKeywords.join(" / ")} 自然融入句子中，練習目標句型結構。`
      );
    }
  }

  // 若無標準參考句，為自由寫作提供單字標記結果
  const finalDiff = bestDiffResult
    ? bestDiffResult.normalizedDiff
    : userTokens.map((t) => ({
        token: t.raw,
        status: COMMON_MISSPELLINGS[t.lower] ? "typo" : "match"
      }));

  // 8. 計算最終 0-100 分數
  const errorCount = issues.filter((it) => it.severity === "error").length;
  const warningCount = issues.filter((it) => it.severity === "warning").length;

  let rawScore = 88;
  if (bestReference) {
    // 聽寫或固定句比對：重視字詞精準覆蓋率
    rawScore = Math.round(bestMatchRatio * 75 + keywordCoverage * 25);
  } else {
    const lenBonus = userTokens.length >= 5 ? 12 : Math.round((userTokens.length / 5) * 12);
    rawScore = Math.round(63 + lenBonus + keywordCoverage * 25);
  }

  rawScore -= errorCount * 10 + warningCount * 5;
  const score = Math.max(0, Math.min(100, rawScore));
  const passed = score >= 75 && errorCount === 0;

  if (issues.length === 0 && score >= 90) {
    pushIssue(
      "tip",
      "excellent_sentence",
      "句構完整、大小寫與標點正確，文法與詞彙運用相當自然！",
      "可點選上方語音按鈕多聽幾遍語調，強化語感記憶。"
    );
  }

  return {
    score,
    passed,
    issues,
    normalizedDiff: finalDiff,
    bestReference
  };
}

/* ==========================================================================
 * 1. EngSentenceDiagramWidget：英語四大視覺文法圖解（純 SVG ＋ 語音互動）
 * ========================================================================== */

const ROLE_LABELS_ZH = {
  subject: "主詞 (S)",
  aux: "助動詞 (Aux)",
  verb: "動詞 (V)",
  object: "受詞 (O)",
  complement: "補語 (C)",
  modifier: "修飾語 (M)",
  connector: "連接詞 (Conj)"
};

const ROLE_SVG_CLASSES = {
  subject: "eng-svg-slot-subject",
  aux: "eng-svg-slot-verb",
  verb: "eng-svg-slot-verb",
  object: "eng-svg-slot-object",
  complement: "eng-svg-slot-object",
  modifier: "eng-svg-slot-modifier",
  connector: "eng-svg-slot-modifier"
};

export class EngSentenceDiagramWidget {
  /**
   * @param {HTMLElement} container
   * @param {Object} [options]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.data = options.data || {};
    this.audio = options.audioService || engAudio;
    this.stateManager = options.stateManager || null;
    this.onNotify = options.onNotify || null;

    this._activeTransformIdx = 0;
    this._activeAxisIdx = 0;
    this._revealedErrorIds = new Set();
    this._activeTurnIdx = -1;
    this._showTranslation = true;
    this._destroyed = false;
  }

  _speak(text, opts = {}) {
    if (!this.audio) return;
    if (this.onNotify && typeof this.audio.setNotifyHandler === "function") {
      this.audio.setNotifyHandler(this.onNotify);
    }
    this.audio.speak(text, opts);
  }

  _buildRoleDiagramSvg(tokens, patternLabel) {
    const list = Array.isArray(tokens) && tokens.length > 0
      ? tokens
      : [
          { text: "Subject", role: "subject", labelZh: "主詞" },
          { text: "Verb", role: "verb", labelZh: "動詞" },
          { text: "Object / Complement", role: "complement", labelZh: "受詞或補語" }
        ];

    const colW = Math.max(115, Math.min(180, Math.floor(680 / Math.max(1, list.length))));
    const gap = 14;
    const totalW = Math.max(640, list.length * (colW + gap) + 32);
    const svgH = 164;

    const svg = createSvgEl("svg", {
      class: "visual-svg eng-blueprint-svg",
      viewBox: `0 0 ${totalW} ${svgH}`,
      role: "img",
      "aria-label": patternLabel || "英語句構角色拆解圖"
    });

    // 底部脈絡線段（表達語順連接）
    const startX = 24;
    if (list.length > 1) {
      const endX = startX + (list.length - 1) * (colW + gap) + colW / 2;
      svg.appendChild(createSvgEl("line", {
        class: "causal-edge",
        x1: startX + colW / 2,
        y1: 128,
        x2: endX,
        y2: 128
      }));
    }

    list.forEach((tok, idx) => {
      const x = startX + idx * (colW + gap);
      const roleKey = String(tok.role || "modifier").toLowerCase();
      const boxCls = ROLE_SVG_CLASSES[roleKey] || "eng-svg-slot-modifier";

      const g = createSvgEl("g", { class: "causal-node", "data-role": roleKey === "subject" ? "cause" : roleKey === "verb" || roleKey === "aux" ? "event" : "effect" });
      g.appendChild(createSvgEl("rect", {
        x,
        y: 22,
        width: colW,
        height: 80,
        rx: 10,
        class: boxCls
      }));

      const roleText = createSvgEl("text", {
        x: x + colW / 2,
        y: 44,
        "text-anchor": "middle",
        class: "climate-axis-label"
      });
      roleText.textContent = tok.labelZh || ROLE_LABELS_ZH[roleKey] || roleKey;
      g.appendChild(roleText);

      const wordText = createSvgEl("text", {
        x: x + colW / 2,
        y: 78,
        "text-anchor": "middle",
        class: "radar-label"
      });
      const rawT = String(tok.text || "");
      wordText.textContent = rawT.length > 16 ? `${rawT.slice(0, 15)}..` : rawT;
      g.appendChild(wordText);

      // 節點序號圓點
      g.appendChild(createSvgEl("circle", {
        cx: x + colW / 2,
        cy: 128,
        r: 9,
        class: "radar-point"
      }));
      const numTxt = createSvgEl("text", {
        x: x + colW / 2,
        y: 132,
        "text-anchor": "middle",
        class: "geo-pin-label"
      });
      numTxt.textContent = String(idx + 1);
      g.appendChild(numTxt);

      svg.appendChild(g);
    });

    return svg;
  }

  _renderSentenceBlueprint(stage) {
    const transforms = Array.isArray(this.data.transformSteps) ? this.data.transformSteps : [];
    const activeTransform = transforms[this._activeTransformIdx] || null;
    const activeTokens = activeTransform?.tokens || this.data.tokens || [];
    const sentenceStr = activeTokens.map((t) => t.text).join(" ").replace(/\s+([.,!?])/g, "$1");

    if (this.data.pattern) {
      stage.appendChild(createHtmlEl("div", "eng-formula-pattern", `句型核心公式：${this.data.pattern}`));
    }

    // 若有句型轉換步驟（如肯定 -> 否定 -> 疑問 / 主動 -> 被動），提供切換按鈕
    if (transforms.length > 0) {
      const tabRow = createHtmlEl("div", "geo-layer-group");
      transforms.forEach((step, idx) => {
        const b = createHtmlEl("button", "geo-layer-btn", step.label || `變換 ${idx + 1}`);
        b.type = "button";
        b.dataset.active = String(this._activeTransformIdx === idx);
        b.addEventListener("click", () => {
          this._activeTransformIdx = idx;
          this.render();
        });
        tabRow.appendChild(b);
      });
      stage.appendChild(tabRow);
    }

    // 純 SVG 語序架構圖
    stage.appendChild(this._buildRoleDiagramSvg(activeTokens, this.data.title));

    // 可點選朗讀之色塊積木列
    const slotsWrap = createHtmlEl("div", "eng-formula-slots");
    activeTokens.forEach((tok) => {
      const chip = createHtmlEl("button", "eng-slot-chip");
      chip.type = "button";
      chip.dataset.role = tok.role || "modifier";
      chip.appendChild(createHtmlEl("span", "eng-pos-badge", tok.labelZh || ROLE_LABELS_ZH[tok.role] || "詞塊"));
      chip.appendChild(createHtmlEl("strong", "", tok.text || ""));
      chip.addEventListener("click", () => {
        this._speak(tok.text || "");
      });
      slotsWrap.appendChild(chip);
    });
    stage.appendChild(slotsWrap);

    if (sentenceStr) {
      const audioBar = createHtmlEl("div", "eng-audio-bar");
      audioBar.appendChild(createHtmlEl("strong", "", sentenceStr));
      const listenBtn = createHtmlEl("button", "eng-audio-btn", "朗讀完整示範句");
      listenBtn.type = "button";
      listenBtn.insertAdjacentHTML("afterbegin", getIconSvg("zap", 16));
      listenBtn.addEventListener("click", () => {
        this._speak(sentenceStr);
      });
      audioBar.appendChild(listenBtn);
      stage.appendChild(audioBar);
    }
  }

  _renderGrammarMatrix(stage) {
    const axes = Array.isArray(this.data.axes) ? this.data.axes : [];
    if (axes.length === 0) {
      stage.appendChild(createHtmlEl("p", "geo-caption", "目前尚無時態軸線資料。"));
      return;
    }

    if (this._activeAxisIdx >= axes.length) this._activeAxisIdx = 0;

    // 純 SVG 時態時間軸
    const svgW = 680;
    const svgH = 128;
    const svg = createSvgEl("svg", {
      class: "visual-svg",
      viewBox: `0 0 ${svgW} ${svgH}`,
      role: "img",
      "aria-label": this.data.title || "英語時態與語法時間軸"
    });
    svg.appendChild(createSvgEl("line", {
      class: "causal-edge",
      x1: 42,
      y1: 58,
      x2: svgW - 42,
      y2: 58
    }));
    // 箭頭端
    svg.appendChild(createSvgEl("polygon", {
      points: `${svgW - 36},58 ${svgW - 50},51 ${svgW - 50},65`,
      class: "radar-point"
    }));

    axes.forEach((ax, idx) => {
      const pct = Number.isFinite(Number(ax.timelinePosPct))
        ? Math.max(8, Math.min(92, Number(ax.timelinePosPct)))
        : Math.round(12 + (idx / Math.max(1, axes.length - 1)) * 76);
      const x = 42 + ((svgW - 84) * pct) / 100;
      const isActive = idx === this._activeAxisIdx;

      const g = createSvgEl("g", { class: "causal-node" });
      g.appendChild(createSvgEl("circle", {
        cx: x,
        cy: 58,
        r: isActive ? 13 : 9,
        class: isActive ? "geo-map-pin" : "radar-point"
      }));

      const titleTxt = createSvgEl("text", {
        x,
        y: 30,
        "text-anchor": "middle",
        class: "radar-label"
      });
      titleTxt.textContent = String(ax.tenseOrRule || "").slice(0, 14);
      g.appendChild(titleTxt);

      const markerTxt = createSvgEl("text", {
        x,
        y: 92,
        "text-anchor": "middle",
        class: "climate-axis-label"
      });
      markerTxt.textContent = String(ax.timeMarker || "").slice(0, 16);
      g.appendChild(markerTxt);

      g.addEventListener("click", () => {
        this._activeAxisIdx = idx;
        this.render();
      });
      svg.appendChild(g);
    });
    stage.appendChild(svg);

    // 互動節點卡片列
    const axisGrid = createHtmlEl("div", "eng-tense-axis");
    axes.forEach((ax, idx) => {
      const card = createHtmlEl("button", "eng-tense-node");
      card.type = "button";
      card.dataset.active = String(idx === this._activeAxisIdx);
      card.appendChild(createHtmlEl("div", "eng-pos-badge", ax.timeMarker || "時間視角"));
      card.appendChild(createHtmlEl("h5", "geo-title", ax.tenseOrRule || ""));
      card.appendChild(createHtmlEl("p", "geo-info-detail", ax.formula || ""));
      card.addEventListener("click", () => {
        this._activeAxisIdx = idx;
        this.render();
      });
      axisGrid.appendChild(card);
    });
    stage.appendChild(axisGrid);

    const active = axes[this._activeAxisIdx];
    if (active) {
      const detail = createHtmlEl("div", "eng-formula-card");
      detail.appendChild(createHtmlEl("strong", "", `核心邏輯與句型：${active.tenseOrRule}（${active.formula}）`));
      const row = createHtmlEl("div", "eng-example-row");
      const textWrap = createHtmlEl("div");
      textWrap.appendChild(createHtmlEl("div", "eng-formula-pattern", active.exampleEn || ""));
      textWrap.appendChild(createHtmlEl("div", "geo-info-detail", active.exampleZh || ""));
      row.appendChild(textWrap);

      if (active.exampleEn) {
        const playBtn = createHtmlEl("button", "eng-audio-btn", "聆聽例句");
        playBtn.type = "button";
        playBtn.addEventListener("click", () => this._speak(active.exampleEn));
        row.appendChild(playBtn);
      }
      detail.appendChild(row);
      stage.appendChild(detail);
    }
  }

  _renderErrorClinic(stage) {
    const cases = Array.isArray(this.data.cases) ? this.data.cases : [];
    if (cases.length === 0) {
      stage.appendChild(createHtmlEl("p", "geo-caption", "目前尚無台式英文診斷範例。"));
      return;
    }

    cases.forEach((c, idx) => {
      const cid = c.id || `err-${idx}`;
      const revealed = this._revealedErrorIds.has(cid);
      const card = createHtmlEl("article", "eng-error-case-card");

      const topRow = createHtmlEl("div", "eng-example-row");
      const wrongSpan = createHtmlEl("span", "eng-chinglish-wrong", `常見誤寫：${c.wrongEn || ""}`);
      topRow.appendChild(wrongSpan);
      if (c.errorToken) {
        topRow.appendChild(createHtmlEl("span", "seal-tag", `病灶：${c.errorToken}`));
      }
      card.appendChild(topRow);

      const ctrlRow = createHtmlEl("div", "geo-layer-group");
      const toggleBtn = createHtmlEl("button", "geo-layer-btn", revealed ? "收起診斷解析" : "點此診斷並查看正解");
      toggleBtn.type = "button";
      toggleBtn.dataset.active = String(revealed);
      toggleBtn.addEventListener("click", () => {
        if (revealed) this._revealedErrorIds.delete(cid);
        else this._revealedErrorIds.add(cid);
        this.render();
      });
      ctrlRow.appendChild(toggleBtn);

      if (c.rightEn) {
        const audioBtn = createHtmlEl("button", "eng-audio-btn", "聽正確唸法");
        audioBtn.type = "button";
        audioBtn.addEventListener("click", () => this._speak(c.rightEn));
        ctrlRow.appendChild(audioBtn);
      }
      card.appendChild(ctrlRow);

      if (revealed) {
        const diagBox = createHtmlEl("div", "eng-feedback-item");
        diagBox.dataset.severity = "tip";
        diagBox.appendChild(createHtmlEl("div", "eng-chinglish-right", `道地正解：${c.rightEn || ""}`));
        diagBox.appendChild(createHtmlEl("p", "", c.diagnosisZh || ""));
        card.appendChild(diagBox);
      }

      stage.appendChild(card);
    });
  }

  _renderDialogueLab(stage) {
    const turns = Array.isArray(this.data.turns) ? this.data.turns : [];
    if (this.data.scenario) {
      stage.appendChild(createHtmlEl("p", "geo-info-detail", `對話情境：${this.data.scenario}`));
    }

    const audioBar = createHtmlEl("div", "eng-audio-bar");
    const ctrlLeft = createHtmlEl("div", "geo-layer-group");

    const playAllBtn = createHtmlEl("button", "eng-audio-btn", "播放雙人對話示範");
    playAllBtn.type = "button";
    playAllBtn.addEventListener("click", () => {
      if (!this.audio) return;
      this.audio.speakDialogue(
        turns.map((t) => ({ speaker: t.speaker || "M", text: t.en || "" })),
        {
          onTurnStart: (idx) => {
            this._activeTurnIdx = idx;
            const rows = stage.querySelectorAll(".eng-dialogue-turn");
            rows.forEach((r, rIdx) => {
              r.dataset.active = String(rIdx === idx);
            });
          },
          onComplete: () => {
            this._activeTurnIdx = -1;
            const rows = stage.querySelectorAll(".eng-dialogue-turn");
            rows.forEach((r) => {
              r.dataset.active = "false";
            });
          }
        }
      );
    });
    ctrlLeft.appendChild(playAllBtn);

    const stopBtn = createHtmlEl("button", "geo-layer-btn", "停止播放");
    stopBtn.type = "button";
    stopBtn.addEventListener("click", () => {
      if (this.audio) this.audio.stop();
      this._activeTurnIdx = -1;
    });
    ctrlLeft.appendChild(stopBtn);

    const zhBtn = createHtmlEl("button", "geo-layer-btn", this._showTranslation ? "隱藏中譯挑戰盲聽" : "顯示中文對照");
    zhBtn.type = "button";
    zhBtn.dataset.active = String(this._showTranslation);
    zhBtn.addEventListener("click", () => {
      this._showTranslation = !this._showTranslation;
      this.render();
    });
    ctrlLeft.appendChild(zhBtn);
    audioBar.appendChild(ctrlLeft);

    const rateGroup = createHtmlEl("div", "eng-rate-group");
    rateGroup.appendChild(createHtmlEl("span", "", "語速："));
    [
      { rate: 0.75, label: "0.75x 慢速" },
      { rate: 1.0, label: "1.0x 標準" },
      { rate: 1.15, label: "1.15x 進階" }
    ].forEach((opt) => {
      const rb = createHtmlEl("button", "eng-rate-btn", opt.label);
      rb.type = "button";
      const curRate = this.audio ? this.audio.getState().rate : 1.0;
      rb.dataset.active = String(Math.abs(curRate - opt.rate) < 0.05);
      rb.addEventListener("click", () => {
        if (this.audio) this.audio.setRate(opt.rate);
        this.render();
      });
      rateGroup.appendChild(rb);
    });
    audioBar.appendChild(rateGroup);
    stage.appendChild(audioBar);

    turns.forEach((t, idx) => {
      const row = createHtmlEl("div", "eng-example-row eng-dialogue-turn");
      row.dataset.active = String(this._activeTurnIdx === idx);

      const textCol = createHtmlEl("div");
      const headLine = createHtmlEl("div", "geo-layer-group");
      headLine.appendChild(createHtmlEl("span", "eng-pos-badge", `${t.name || t.speaker || "Speaker"}`));
      if (t.focusPoint) {
        headLine.appendChild(createHtmlEl("span", "geo-info-tag", `重點：${t.focusPoint}`));
      }
      textCol.appendChild(headLine);
      textCol.appendChild(createHtmlEl("div", "eng-formula-pattern", t.en || ""));
      if (this._showTranslation && t.zh) {
        textCol.appendChild(createHtmlEl("div", "geo-info-detail", t.zh));
      }
      row.appendChild(textCol);

      const sayBtn = createHtmlEl("button", "eng-audio-btn", "單句跟讀");
      sayBtn.type = "button";
      sayBtn.addEventListener("click", () => {
        this._speak(t.en || "", { voiceRole: t.speaker || "N" });
      });
      row.appendChild(sayBtn);
      stage.appendChild(row);
    });
  }

  render() {
    if (!this.container || this._destroyed) return;
    this.container.innerHTML = "";

    const stage = createHtmlEl("section", "eng-diagram-stage");
    if (this.data.title) {
      stage.appendChild(createHtmlEl("h4", "geo-title", this.data.title));
    }
    if (this.data.caption) {
      stage.appendChild(createHtmlEl("p", "geo-caption", this.data.caption));
    }

    const type = String(this.data.type || this.data.visualType || "sentence_blueprint").toLowerCase();
    if (type === "grammar_matrix") {
      this._renderGrammarMatrix(stage);
    } else if (type === "error_clinic") {
      this._renderErrorClinic(stage);
    } else if (type === "dialogue_lab") {
      this._renderDialogueLab(stage);
    } else {
      this._renderSentenceBlueprint(stage);
    }

    this.container.appendChild(stage);
  }

  destroy() {
    this._destroyed = true;
    if (this.audio) this.audio.stop();
    if (this.container) {
      this.container.innerHTML = "";
    }
  }
}

/* ==========================================================================
 * 2. EngGrammarLab：句型積木重組 / 聽音寫句 / 中翻英造句校正實驗室
 * ========================================================================== */

const BUILTIN_FALLBACK_PROMPTS = {
  dictation: [
    {
      id: "dict-builtin-1",
      en: "My sister is very busy on weekends.",
      zh: "我姊姊週末非常忙碌。",
      hint: "注意第三人稱單數 be 動詞 is 與星期複數 on weekends。",
      focus: "be 動詞與時間介系詞"
    },
    {
      id: "dict-builtin-2",
      en: "Please remember to turn off the lights before leaving.",
      zh: "離開前請記得去關燈。",
      hint: "remember to V 表示記得去做尚未執行的動作。",
      focus: "不定詞與動名詞"
    },
    {
      id: "dict-builtin-3",
      en: "Have you ever visited the museum in Taipei?",
      zh: "你曾經參觀過台北的博物館嗎？",
      hint: "現在完成式疑問句 Have + S + ever + Vpp。",
      focus: "現在完成式經驗用法"
    }
  ],
  writing: [
    {
      id: "write-builtin-1",
      promptZh: "請用英語寫出：「雖然今天下雨，我們還是去公園散步。」（注意避免 although 與 but 同時出現）",
      targetPattern: "Although it rained today, we still took a walk in the park.",
      requiredKeywords: ["park"],
      sampleAnswers: [
        "Although it rained today, we still walked in the park.",
        "Although it is raining today, we still take a walk in the park.",
        "It rained today, but we still took a walk in the park."
      ],
      tips: "英語複合句只能使用一個連接詞：保留 Although 或保留 but 擇一即可。"
    },
    {
      id: "write-builtin-2",
      promptZh: "請用英語寫出：「我非常喜歡在圖書館閱讀英文故事。」（注意 avoid very like）",
      targetPattern: "S + really like / like ... very much.",
      requiredKeywords: ["library", "English"],
      sampleAnswers: [
        "I really like reading English stories in the library.",
        "I like to read English stories in the library very much."
      ],
      tips: "「非常喜歡」不可寫成 I very like，應改為 I really like ... 或 I like ... very much。"
    }
  ]
};

export class EngGrammarLab {
  /**
   * @param {HTMLElement} container
   * @param {Object} [options]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.mode = this._normalizeMode(options.mode || "syntax");
    this.lessons = Array.isArray(options.lessons) ? options.lessons : [];
    this.lesson = options.lesson || null;
    this.unitId = options.unitId || (this.lesson ? this.lesson.id : null);
    this.stateManager = options.stateManager || null;
    this.gamification = options.gamification || null;
    this.audio = options.audioService || engAudio;
    this.onNavigate = options.onNavigate || null;
    this.onNotify = options.onNotify || null;

    this._promptIdx = 0;
    this._syntaxPlacedIds = [];
    this._syntaxTiles = [];
    this._syntaxResult = null;
    this._dictationInput = "";
    this._dictationResult = null;
    this._dictationShowHint = false;
    this._writingInput = "";
    this._writingResult = null;
    this._destroyed = false;

    if (!this.lesson && this.unitId && this.lessons.length > 0) {
      this.lesson = this.lessons.find((l) => l.id === this.unitId) || this.lessons[0];
    } else if (!this.lesson && this.lessons.length > 0) {
      this.lesson = this.lessons[0];
    }
  }

  _normalizeMode(raw) {
    const m = String(raw || "syntax").toLowerCase();
    if (["dictation", "writing", "syntax"].includes(m)) return m;
    return "syntax";
  }

  _getActivePrompts() {
    const lp = this.lesson?.labPrompts || {};
    const dictationList = Array.isArray(lp.dictation) && lp.dictation.length > 0
      ? lp.dictation
      : [];
    const writingList = Array.isArray(lp.writing) && lp.writing.length > 0
      ? lp.writing
      : [];

    // 若該單元尚未配置 labPrompts，由單元的 sentenceFormulas / flashcards 自動萃取素材
    const derivedDictation = [...dictationList];
    if (derivedDictation.length === 0 && this.lesson) {
      if (Array.isArray(this.lesson.sentenceFormulas)) {
        for (const sf of this.lesson.sentenceFormulas) {
          for (const ex of sf.examples || []) {
            if (ex.en) {
              derivedDictation.push({
                id: `derived-d-${derivedDictation.length}`,
                en: ex.en,
                zh: ex.zh || "",
                hint: sf.label || this.lesson.grammarFocus || "",
                focus: this.lesson.grammarFocus || sf.label || ""
              });
            }
          }
        }
      }
      if (derivedDictation.length === 0 && Array.isArray(this.lesson.flashcards)) {
        for (const fc of this.lesson.flashcards) {
          if (fc.audioText) {
            derivedDictation.push({
              id: `derived-fc-${derivedDictation.length}`,
              en: fc.audioText,
              zh: fc.back || "",
              hint: fc.front || "",
              focus: fc.tag || this.lesson.title || ""
            });
          }
        }
      }
    }

    const finalDictation = derivedDictation.length > 0 ? derivedDictation : BUILTIN_FALLBACK_PROMPTS.dictation;

    const derivedWriting = [...writingList];
    if (derivedWriting.length === 0 && this.lesson && Array.isArray(this.lesson.sentenceFormulas)) {
      for (const sf of this.lesson.sentenceFormulas) {
        const firstEx = (sf.examples || [])[0];
        if (firstEx && firstEx.en && firstEx.zh) {
          derivedWriting.push({
            id: `derived-w-${derivedWriting.length}`,
            promptZh: `請運用本單元句型寫出：「${firstEx.zh}」`,
            targetPattern: sf.pattern || this.lesson.grammarFocus || "",
            requiredKeywords: firstEx.highlight ? [firstEx.highlight] : [],
            sampleAnswers: sf.examples.map((e) => e.en).filter(Boolean),
            tips: this.lesson.coreLogic || sf.label || ""
          });
        }
      }
    }
    const finalWriting = derivedWriting.length > 0 ? derivedWriting : BUILTIN_FALLBACK_PROMPTS.writing;

    return { dictation: finalDictation, writing: finalWriting };
  }

  _initSyntaxTiles(sentence) {
    const rawTokens = String(sentence || "").trim().split(/\s+/).filter(Boolean);
    const items = rawTokens.map((word, idx) => ({ id: `tile-${idx}`, text: word }));
    // 確定性洗牌但避開原順序
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    if (shuffled.length >= 2 && shuffled.every((t, i) => t.text === items[i].text)) {
      [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    }
    this._syntaxTiles = shuffled;
    this._syntaxPlacedIds = [];
    this._syntaxResult = null;
  }

  _recordPractice(mode, promptText, userInput, result) {
    if (this.stateManager && typeof this.stateManager.recordEngWriting === "function") {
      this.stateManager.recordEngWriting({
        mode,
        unitId: this.lesson?.id || this.unitId || "",
        prompt: promptText,
        userInput,
        score: result.score,
        issuesCount: (result.issues || []).filter((i) => i.severity === "error").length,
        feedbackSummary: (result.issues && result.issues[0]?.messageZh) || "完成練習"
      });
    } else if (this.stateManager && typeof this.stateManager.recordUnitAnswer === "function") {
      this.stateManager.recordUnitAnswer(this.lesson?.id || this.unitId || "", result.passed, "eng_writing");
    }

    if (this.gamification) {
      if (result.passed) {
        this.gamification.grantBonusXP(25, `完成英語實驗室（${mode}）`, { completedAny: true });
      }
      if (typeof this.gamification.recordDailyProgress === "function") {
        this.gamification.recordDailyProgress({ type: "challenge", correctDelta: result.passed ? 1 : 0 });
      }
    }
  }

  _renderDiffAndFeedback(parent, result, referenceText) {
    const panel = createHtmlEl("div", "eng-feedback-panel");

    // 分數進度列
    const scoreRow = createHtmlEl("div", "eng-audio-bar");
    scoreRow.appendChild(createHtmlEl("strong", "", `評分結果：${result.score} / 100 分（${result.passed ? "表現優良" : "可依建議微調再試"}）`));
    const prog = createHtmlEl("progress", "game-xp-bar");
    prog.max = 100;
    prog.value = result.score;
    scoreRow.appendChild(prog);
    panel.appendChild(scoreRow);

    // 逐字差異視覺列
    if (Array.isArray(result.normalizedDiff) && result.normalizedDiff.length > 0) {
      const diffTitle = createHtmlEl("p", "geo-info-detail", "逐字對齊檢視（綠色：正確｜紅色：拼寫誤差或多餘字｜黃色：漏字）：");
      panel.appendChild(diffTitle);
      const diffRow = createHtmlEl("div", "eng-diff-row");
      result.normalizedDiff.forEach((tok) => {
        const span = createHtmlEl("span", "eng-diff-token", tok.token);
        span.dataset.diff = tok.status;
        diffRow.appendChild(span);
      });
      panel.appendChild(diffRow);
    }

    // 具體改進建議清單
    for (const iss of result.issues || []) {
      const item = createHtmlEl("div", "eng-feedback-item");
      item.dataset.severity = iss.severity || "tip";
      item.appendChild(createHtmlEl("strong", "", iss.messageZh));
      item.appendChild(createHtmlEl("p", "", iss.suggestionZh));
      panel.appendChild(item);
    }

    if (referenceText) {
      const refBar = createHtmlEl("div", "eng-example-row");
      refBar.appendChild(createHtmlEl("span", "eng-chinglish-right", `參考解答：${referenceText}`));
      const listenBtn = createHtmlEl("button", "eng-audio-btn", "聆聽標準示範");
      listenBtn.type = "button";
      listenBtn.addEventListener("click", () => this.audio.speak(referenceText));
      refBar.appendChild(listenBtn);
      panel.appendChild(refBar);
    }

    parent.appendChild(panel);
  }

  _renderSyntaxMode(stage, prompts) {
    const list = prompts.dictation;
    const item = list[this._promptIdx % list.length];
    if (this._syntaxTiles.length === 0 || this._syntaxTiles._sourceId !== item.id) {
      this._initSyntaxTiles(item.en);
      this._syntaxTiles._sourceId = item.id;
    }

    const box = createHtmlEl("div", "eng-dictation-box");
    box.appendChild(createHtmlEl("span", "eng-pos-badge", `題目 ${(this._promptIdx % list.length) + 1} / ${list.length} ・ ${item.focus || "句構重組"}`));
    box.appendChild(createHtmlEl("h4", "geo-title", `請依英語語序重組：「${item.zh || "點擊下方詞塊組成正確英文句子"}」`));
    if (item.hint) {
      box.appendChild(createHtmlEl("p", "geo-info-detail", `結構提示：${item.hint}`));
    }

    const audioBar = createHtmlEl("div", "eng-audio-bar");
    const playCueBtn = createHtmlEl("button", "eng-audio-btn", "先聽一次句子語調（音訊輔助）");
    playCueBtn.type = "button";
    playCueBtn.addEventListener("click", () => this.audio.speak(item.en));
    audioBar.appendChild(playCueBtn);
    box.appendChild(audioBar);

    // 放置區
    box.appendChild(createHtmlEl("p", "timeline-filter-label", "你的組句區（點擊已選詞塊可退回）："));
    const zone = createHtmlEl("div", "eng-syntax-zone");
    const tileMap = new Map(this._syntaxTiles.map((t) => [t.id, t]));
    if (this._syntaxPlacedIds.length === 0) {
      zone.appendChild(createHtmlEl("span", "geo-caption", "請依序點擊下方單字積木塊拼出完整句子..."));
    } else {
      this._syntaxPlacedIds.forEach((tid) => {
        const t = tileMap.get(tid);
        if (!t) return;
        const btn = createHtmlEl("button", "eng-word-tile", t.text);
        btn.type = "button";
        btn.addEventListener("click", () => {
          this._syntaxPlacedIds = this._syntaxPlacedIds.filter((id) => id !== tid);
          this._syntaxResult = null;
          this.render();
        });
        zone.appendChild(btn);
      });
    }
    box.appendChild(zone);

    // 詞塊池
    box.appendChild(createHtmlEl("p", "timeline-filter-label", "待選單字積木："));
    const pool = createHtmlEl("div", "eng-syntax-pool");
    this._syntaxTiles.forEach((t) => {
      const placed = this._syntaxPlacedIds.includes(t.id);
      const btn = createHtmlEl("button", "eng-word-tile", t.text);
      btn.type = "button";
      btn.dataset.placed = String(placed);
      btn.disabled = placed;
      btn.addEventListener("click", () => {
        if (!placed) {
          this._syntaxPlacedIds.push(t.id);
          this._syntaxResult = null;
          this.audio.speak(t.text, { rate: 1.05 });
          this.render();
        }
      });
      pool.appendChild(btn);
    });
    box.appendChild(pool);

    const actions = createHtmlEl("div", "geo-layer-group");
    const checkBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "核對語序並朗讀驗證");
    checkBtn.type = "button";
    checkBtn.addEventListener("click", () => {
      const assembled = this._syntaxPlacedIds.map((id) => tileMap.get(id)?.text || "").join(" ").trim();
      const res = evaluateEnglishWriting(assembled, { sampleAnswers: [item.en] });
      this._syntaxResult = res;
      this._recordPractice("syntax", item.zh || item.en, assembled, res);
      if (res.passed) {
        this.audio.speak(item.en);
      }
      this.render();
    });
    actions.appendChild(checkBtn);

    const resetBtn = createHtmlEl("button", "geo-layer-btn", "清空重組");
    resetBtn.type = "button";
    resetBtn.addEventListener("click", () => {
      this._syntaxPlacedIds = [];
      this._syntaxResult = null;
      this.render();
    });
    actions.appendChild(resetBtn);

    const nextBtn = createHtmlEl("button", "geo-layer-btn", "下一題練習");
    nextBtn.type = "button";
    nextBtn.addEventListener("click", () => {
      this._promptIdx = (this._promptIdx + 1) % list.length;
      this._syntaxTiles = [];
      this._syntaxPlacedIds = [];
      this._syntaxResult = null;
      this.render();
    });
    actions.appendChild(nextBtn);
    box.appendChild(actions);

    if (this._syntaxResult) {
      this._renderDiffAndFeedback(box, this._syntaxResult, item.en);
    }

    stage.appendChild(box);
  }

  _renderDictationMode(stage, prompts) {
    const list = prompts.dictation;
    const item = list[this._promptIdx % list.length];

    const box = createHtmlEl("div", "eng-dictation-box");
    box.appendChild(createHtmlEl("span", "eng-pos-badge", `聽寫第 ${(this._promptIdx % list.length) + 1} / ${list.length} 題 ・ ${item.focus || "聽音寫句"}`));
    box.appendChild(createHtmlEl("h4", "geo-title", "聽音寫句訓練：請點擊播放音檔，聽完後輸入完整英文句子"));

    const audioBar = createHtmlEl("div", "eng-audio-bar");
    const leftBtns = createHtmlEl("div", "geo-layer-group");
    const playBtn = createHtmlEl("button", "eng-audio-btn", "播放英語句子");
    playBtn.type = "button";
    playBtn.addEventListener("click", () => this.audio.speak(item.en));
    leftBtns.appendChild(playBtn);

    const slowBtn = createHtmlEl("button", "eng-audio-btn", "0.75x 慢速清晰重播");
    slowBtn.type = "button";
    slowBtn.addEventListener("click", () => this.audio.speak(item.en, { rate: 0.75 }));
    leftBtns.appendChild(slowBtn);

    const hintBtn = createHtmlEl("button", "geo-layer-btn", this._dictationShowHint ? "隱藏中文提示" : "查看中文語意提示");
    hintBtn.type = "button";
    hintBtn.dataset.active = String(this._dictationShowHint);
    hintBtn.addEventListener("click", () => {
      this._dictationShowHint = !this._dictationShowHint;
      this.render();
    });
    leftBtns.appendChild(hintBtn);
    audioBar.appendChild(leftBtns);

    const langGroup = createHtmlEl("div", "eng-rate-group");
    langGroup.appendChild(createHtmlEl("span", "", "口音："));
    [
      { id: "en-US", label: "美式 (US)" },
      { id: "en-GB", label: "英式 (GB)" }
    ].forEach((lg) => {
      const b = createHtmlEl("button", "eng-rate-btn", lg.label);
      b.type = "button";
      b.dataset.active = String(this.audio.getState().lang === lg.id);
      b.addEventListener("click", () => {
        this.audio.setLang(lg.id);
        this.render();
      });
      langGroup.appendChild(b);
    });
    audioBar.appendChild(langGroup);
    box.appendChild(audioBar);

    if (this._dictationShowHint) {
      const hintBox = createHtmlEl("div", "diagram-info-box");
      hintBox.appendChild(createHtmlEl("p", "", `中文語意：${item.zh || ""}`));
      if (item.hint) hintBox.appendChild(createHtmlEl("p", "geo-info-detail", `文法提醒：${item.hint}`));
      box.appendChild(hintBox);
    }

    const inputEl = createHtmlEl("textarea", "eng-input-area");
    inputEl.rows = 3;
    inputEl.placeholder = "請在此輸入你聽到的完整英文句子（注意句首大寫與句尾標點）...";
    inputEl.value = this._dictationInput;
    inputEl.addEventListener("input", (e) => {
      this._dictationInput = e.target.value;
    });
    box.appendChild(inputEl);

    const actions = createHtmlEl("div", "geo-layer-group");
    const submitBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "送出批改與拼字診斷");
    submitBtn.type = "button";
    submitBtn.addEventListener("click", () => {
      const res = evaluateEnglishWriting(this._dictationInput, { sampleAnswers: [item.en] });
      this._dictationResult = res;
      this._recordPractice("dictation", item.zh || item.en, this._dictationInput, res);
      this.render();
    });
    actions.appendChild(submitBtn);

    const nextBtn = createHtmlEl("button", "geo-layer-btn", "下一題聽寫");
    nextBtn.type = "button";
    nextBtn.addEventListener("click", () => {
      this._promptIdx = (this._promptIdx + 1) % list.length;
      this._dictationInput = "";
      this._dictationResult = null;
      this._dictationShowHint = false;
      this.render();
    });
    actions.appendChild(nextBtn);
    box.appendChild(actions);

    if (this._dictationResult) {
      this._renderDiffAndFeedback(box, this._dictationResult, item.en);
    }

    stage.appendChild(box);
  }

  _renderWritingMode(stage, prompts) {
    const list = prompts.writing;
    const item = list[this._promptIdx % list.length];

    const box = createHtmlEl("div", "eng-dictation-box");
    box.appendChild(createHtmlEl("span", "eng-pos-badge", `中翻英造句第 ${(this._promptIdx % list.length) + 1} / ${list.length} 題`));
    box.appendChild(createHtmlEl("h4", "geo-title", item.promptZh || "請依提示完成英語造句"));

    if (item.targetPattern) {
      box.appendChild(createHtmlEl("div", "eng-formula-pattern", `目標句型公式：${item.targetPattern}`));
    }
    if (Array.isArray(item.requiredKeywords) && item.requiredKeywords.length > 0) {
      const kwRow = createHtmlEl("div", "eng-collocation-row");
      kwRow.appendChild(createHtmlEl("span", "timeline-filter-label", "建議使用字詞："));
      item.requiredKeywords.forEach((kw) => {
        kwRow.appendChild(createHtmlEl("span", "eng-pos-badge", kw));
      });
      box.appendChild(kwRow);
    }
    if (item.tips) {
      box.appendChild(createHtmlEl("p", "geo-info-detail", `寫作引導：${item.tips}`));
    }

    const inputEl = createHtmlEl("textarea", "eng-input-area");
    inputEl.rows = 3;
    inputEl.placeholder = "請寫出你的英文句子，系統將即時偵測拼字、冠詞、主詞動詞一致性與台式英文誤區...";
    inputEl.value = this._writingInput;
    inputEl.addEventListener("input", (e) => {
      this._writingInput = e.target.value;
    });
    box.appendChild(inputEl);

    const actions = createHtmlEl("div", "geo-layer-group");
    const submitBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "送出校正與獲得具體建議");
    submitBtn.type = "button";
    submitBtn.addEventListener("click", () => {
      const res = evaluateEnglishWriting(this._writingInput, item);
      this._writingResult = res;
      this._recordPractice("writing", item.promptZh || "", this._writingInput, res);
      this.render();
    });
    actions.appendChild(submitBtn);

    const speakMineBtn = createHtmlEl("button", "eng-audio-btn", "朗讀我寫的句子");
    speakMineBtn.type = "button";
    speakMineBtn.addEventListener("click", () => {
      if (this._writingInput.trim()) {
        this.audio.speak(this._writingInput);
      }
    });
    actions.appendChild(speakMineBtn);

    const nextBtn = createHtmlEl("button", "geo-layer-btn", "下一題造句");
    nextBtn.type = "button";
    nextBtn.addEventListener("click", () => {
      this._promptIdx = (this._promptIdx + 1) % list.length;
      this._writingInput = "";
      this._writingResult = null;
      this.render();
    });
    actions.appendChild(nextBtn);
    box.appendChild(actions);

    if (this._writingResult) {
      const ref = (item.sampleAnswers && item.sampleAnswers[0]) || "";
      this._renderDiffAndFeedback(box, this._writingResult, ref);
    }

    stage.appendChild(box);
  }

  render() {
    if (!this.container || this._destroyed) return;
    this.container.innerHTML = "";

    const shell = createHtmlEl("div", "eng-lab-shell");

    // 頂部模式切換與單元切換列
    const tabsBar = createHtmlEl("div", "eng-lab-tabs");
    const modeBtns = createHtmlEl("div", "geo-layer-group");
    [
      { id: "syntax", label: "句型積木重組" },
      { id: "dictation", label: "聽音寫句聽寫" },
      { id: "writing", label: "中翻英與寫作診斷" }
    ].forEach((m) => {
      const b = createHtmlEl("button", "eng-level-pill", m.label);
      b.type = "button";
      b.dataset.active = String(this.mode === m.id);
      b.addEventListener("click", () => {
        this.audio.stop();
        this.mode = m.id;
        this._promptIdx = 0;
        this._syntaxTiles = [];
        this._syntaxPlacedIds = [];
        this._syntaxResult = null;
        this._dictationResult = null;
        this._writingResult = null;
        this.render();
      });
      modeBtns.appendChild(b);
    });
    tabsBar.appendChild(modeBtns);

    // 若於獨立實驗室（非嵌入式且無鎖定單一單元），提供單元選擇器
    const isEmbedded = String(this.options.mode || "").toLowerCase() === "embedded";
    if (this.lessons.length > 0 && !this.options.lockUnit && !isEmbedded) {
      const unitSelect = createHtmlEl("select", "eng-rate-btn");
      unitSelect.setAttribute("aria-label", "選擇練習課程單元");
      this.lessons.forEach((ls) => {
        const opt = document.createElement("option");
        opt.value = ls.id;
        opt.textContent = `${ls.id} ${ls.title}`;
        if (this.lesson && ls.id === this.lesson.id) opt.selected = true;
        unitSelect.appendChild(opt);
      });
      unitSelect.addEventListener("change", (e) => {
        const chosen = this.lessons.find((l) => l.id === e.target.value);
        if (chosen) {
          this.lesson = chosen;
          this.unitId = chosen.id;
          this._promptIdx = 0;
          this._syntaxTiles = [];
          this._syntaxPlacedIds = [];
          this._syntaxResult = null;
          this._dictationInput = "";
          this._dictationResult = null;
          this._writingInput = "";
          this._writingResult = null;
          this.render();
        }
      });
      tabsBar.appendChild(unitSelect);
    }
    shell.appendChild(tabsBar);

    const stage = createHtmlEl("div", "eng-lab-stage");
    const prompts = this._getActivePrompts();

    if (this.mode === "dictation") {
      this._renderDictationMode(stage, prompts);
    } else if (this.mode === "writing") {
      this._renderWritingMode(stage, prompts);
    } else {
      this._renderSyntaxMode(stage, prompts);
    }

    // 顯示最近練習紀錄（若非內嵌精簡模式）
    if (!this.options.compact && !isEmbedded && this.stateManager && typeof this.stateManager.getEngWritingLog === "function") {
      const logs = this.stateManager.getEngWritingLog().slice(0, 5);
      if (logs.length > 0) {
        const histBox = createHtmlEl("section", "diagram-info-box");
        histBox.appendChild(createHtmlEl("h5", "geo-title", "最近聽寫與寫作校正紀錄"));
        const tbl = createHtmlEl("table", "zebra-table");
        const thead = createHtmlEl("thead");
        const hr = createHtmlEl("tr");
        ["模式", "你的輸入", "分數", "診斷摘要"].forEach((t) => hr.appendChild(createHtmlEl("th", "", t)));
        thead.appendChild(hr);
        tbl.appendChild(thead);
        const tbody = createHtmlEl("tbody");
        logs.forEach((lg) => {
          const tr = createHtmlEl("tr");
          tr.appendChild(createHtmlEl("td", "", lg.mode === "dictation" ? "聽音寫句" : lg.mode === "writing" ? "造句診斷" : "句型重組"));
          tr.appendChild(createHtmlEl("td", "", lg.userInput || ""));
          tr.appendChild(createHtmlEl("td", "", `${lg.score ?? 0} 分`));
          tr.appendChild(createHtmlEl("td", "", lg.feedbackSummary || ""));
          tbody.appendChild(tr);
        });
        tbl.appendChild(tbody);
        histBox.appendChild(tbl);
        stage.appendChild(histBox);
      }
    }

    shell.appendChild(stage);
    this.container.appendChild(shell);
  }

  destroy() {
    this._destroyed = true;
    if (this.audio) this.audio.stop();
    if (this.container) {
      this.container.innerHTML = "";
    }
  }
}
