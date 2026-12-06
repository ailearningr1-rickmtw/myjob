/**
 * 英語科 Web Speech API 語音朗讀與會考聽力模擬服務（engAudio.js）
 * 規範：純靜態 ES6 模組、零 Inline CSS、零 Emoji、繁體中文（台灣）提示與註解
 * 支援功能：
 * - 美式英語 (en-US) / 英式英語 (en-GB) 語音切換
 * - 語速控制 (0.75x 慢速清晰 / 1.0x 標準會考 / 1.15x 進階)
 * - 單字朗讀、例句朗讀、段落逐句朗讀
 * - 雙人聽力對話 (透過音高與聲線區分 Man/Woman 或 Speaker A/B)
 * - 仿會考聽力連播 2 遍與中止安全控制
 * - 不支援瀏覽器之優雅降級與純文字備援通知
 */

const MIN_RATE = 0.7;
const MAX_RATE = 1.3;

const FEMALE_NAME_HINTS = [
  "female", "woman", "girl", "samantha", "victoria", "karen", "moira",
  "tessa", "serena", "fiona", "zira", "hazel", "susan", "libby", "sonia",
  "aria", "jenny", "michelle", "emma", "olivia", "kate", "ava", "allison"
];

const MALE_NAME_HINTS = [
  "male", "man", "boy", "alex", "daniel", "fred", "oliver", "arthur",
  "david", "mark", "george", "ryan", "guy", "andrew", "christopher", "eric",
  "thomas", "lee", "rishi", "aaron"
];

/**
 * 清理朗讀文字中的特殊標記與填空底線
 * @param {string} rawText
 * @returns {string}
 */
export function sanitizeSpeechText(rawText) {
  return String(rawText ?? "")
    .replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, "$1")
    .replace(/_{2,}/g, ", blank, ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * 將英文段落拆分為句子陣列，供逐句朗讀與高亮追蹤
 * @param {string} rawPassage
 * @returns {string[]}
 */
export function splitEnglishSentences(rawPassage) {
  const cleaned = sanitizeSpeechText(rawPassage);
  if (!cleaned) return [];
  const matches = cleaned.match(/[^.!?]+[.!?]+|[^.!?]+$/g);
  if (!matches) return [cleaned];
  return matches.map((s) => s.trim()).filter(Boolean);
}

export class EngAudioService {
  /**
   * @param {Object} [options]
   * @param {number} [options.defaultRate=1.0]
   * @param {'en-US'|'en-GB'} [options.defaultLang='en-US']
   * @param {(payload: { title: string, message: string, variant?: string }) => void} [options.onNotify]
   */
  constructor(options = {}) {
    this.rate = this._clampRate(options.defaultRate ?? 1.0);
    this.lang = options.defaultLang === "en-GB" ? "en-GB" : "en-US";
    this.onNotify = typeof options.onNotify === "function" ? options.onNotify : null;

    this._speaking = false;
    this._sessionId = 0;
    this._activeTimers = new Set();
    this._voices = [];
    this._notifiedUnsupported = false;

    this._initVoices();
  }

  _clampRate(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return 1.0;
    return Math.min(MAX_RATE, Math.max(MIN_RATE, Math.round(num * 100) / 100));
  }

  _getSynth() {
    if (typeof window === "undefined") return null;
    if (!("speechSynthesis" in window) || typeof window.SpeechSynthesisUtterance === "undefined") {
      return null;
    }
    return window.speechSynthesis;
  }

  _initVoices() {
    const synth = this._getSynth();
    if (!synth) return;
    const loadVoices = () => {
      try {
        const list = synth.getVoices();
        if (Array.isArray(list) && list.length > 0) {
          this._voices = list;
        }
      } catch (_err) {
        this._voices = [];
      }
    };
    loadVoices();
    if (typeof synth.addEventListener === "function") {
      synth.addEventListener("voiceschanged", loadVoices);
    }
  }

  /**
   * 裝置是否支援瀏覽器語音合成
   * @returns {boolean}
   */
  isSupported() {
    return this._getSynth() !== null;
  }

  /**
   * 取得目前英語語音包數量
   * @returns {number}
   */
  getEnglishVoicesCount() {
    if (!this._voices || this._voices.length === 0) {
      this._initVoices();
    }
    return (this._voices || []).filter((v) => String(v.lang || "").toLowerCase().startsWith("en")).length;
  }

  /**
   * 取得目前語音引擎狀態快照
   * @returns {{ supported: boolean, speaking: boolean, rate: number, lang: string, voicesCount: number }}
   */
  getState() {
    return {
      supported: this.isSupported(),
      speaking: this._speaking,
      rate: this.rate,
      lang: this.lang,
      voicesCount: this.getEnglishVoicesCount()
    };
  }

  /**
   * 設定預設朗讀語速（0.7 ~ 1.3）
   * @param {number} rate
   * @returns {number}
   */
  setRate(rate) {
    this.rate = this._clampRate(rate);
    return this.rate;
  }

  /**
   * 切換美式（en-US）或英式（en-GB）語音
   * @param {'en-US'|'en-GB'} lang
   * @returns {string}
   */
  setLang(lang) {
    this.lang = lang === "en-GB" ? "en-GB" : "en-US";
    return this.lang;
  }

  /**
   * 設定通知回呼
   * @param {Function|null} fn
   */
  setNotifyHandler(fn) {
    this.onNotify = typeof fn === "function" ? fn : null;
  }

  _clearTimers() {
    for (const tId of this._activeTimers) {
      clearTimeout(tId);
    }
    this._activeTimers.clear();
  }

  _wait(ms, expectedSession) {
    return new Promise((resolve) => {
      const safeMs = Math.max(0, Number(ms) || 0);
      const tId = setTimeout(() => {
        this._activeTimers.delete(tId);
        resolve(this._sessionId === expectedSession);
      }, safeMs);
      this._activeTimers.add(tId);
    });
  }

  _notifyFallback(customMsg) {
    if (this._notifiedUnsupported) return;
    this._notifiedUnsupported = true;
    if (typeof this.onNotify === "function") {
      this.onNotify({
        title: "語音合成備援提示",
        message: customMsg || "目前瀏覽器環境未提供英語語音包，系統已為您啟用純文字腳本對照模式。",
        variant: "warning"
      });
    }
  }

  _pickVoice(targetLang, voiceRole = "N") {
    if (!this._voices || this._voices.length === 0) {
      this._initVoices();
    }
    const allVoices = Array.isArray(this._voices) ? this._voices : [];
    if (allVoices.length === 0) return null;

    const normalizedLang = String(targetLang || this.lang || "en-US").toLowerCase();
    const langPrefix = normalizedLang.slice(0, 2);

    let candidates = allVoices.filter((v) => String(v.lang || "").toLowerCase() === normalizedLang);
    if (candidates.length === 0) {
      candidates = allVoices.filter((v) => String(v.lang || "").toLowerCase().startsWith(normalizedLang.slice(0, 5)));
    }
    if (candidates.length === 0) {
      candidates = allVoices.filter((v) => String(v.lang || "").toLowerCase().startsWith(langPrefix));
    }
    if (candidates.length === 0) return null;

    const role = String(voiceRole || "N").toUpperCase();
    if (role === "W" || role === "B" || role === "WOMAN") {
      const femaleMatch = candidates.find((v) => {
        const nm = String(v.name || "").toLowerCase();
        return FEMALE_NAME_HINTS.some((hint) => nm.includes(hint));
      });
      if (femaleMatch) return femaleMatch;
      if (candidates.length >= 2) return candidates[1];
    } else if (role === "M" || role === "A" || role === "MAN") {
      const maleMatch = candidates.find((v) => {
        const nm = String(v.name || "").toLowerCase();
        return MALE_NAME_HINTS.some((hint) => nm.includes(hint));
      });
      if (maleMatch) return maleMatch;
      return candidates[0];
    }

    const naturalVoice = candidates.find((v) => String(v.name || "").toLowerCase().includes("natural"));
    return naturalVoice || candidates[0];
  }

  _resolvePitch(voiceRole, customPitch) {
    if (typeof customPitch === "number" && Number.isFinite(customPitch)) {
      return Math.min(1.6, Math.max(0.6, customPitch));
    }
    const role = String(voiceRole || "N").toUpperCase();
    if (role === "M" || role === "A" || role === "MAN") return 0.9;
    if (role === "W" || role === "B" || role === "WOMAN") return 1.14;
    return 1.0;
  }

  /**
   * 立即停止目前朗讀佇列與等待計時器
   */
  stop() {
    this._sessionId += 1;
    this._speaking = false;
    this._clearTimers();
    const synth = this._getSynth();
    if (synth) {
      try {
        synth.cancel();
      } catch (_err) {
        // 忽略部分瀏覽器取消佇列時的內部異常
      }
    }
  }

  /**
   * 朗讀英文單字、句子或短文
   * @param {string} text
   * @param {Object} [opts]
   * @returns {Promise<boolean>}
   */
  speak(text, opts = {}) {
    const clean = sanitizeSpeechText(text);
    if (!clean) return Promise.resolve(false);

    const synth = this._getSynth();
    if (!synth) {
      this._notifyFallback();
      if (typeof opts.onError === "function") {
        opts.onError(new Error("speechSynthesis unavailable"));
      }
      if (typeof opts.onEnd === "function") {
        opts.onEnd();
      }
      return Promise.resolve(false);
    }

    if (!opts._keepSession) {
      this.stop();
    }
    const session = this._sessionId;
    const targetLang = opts.lang || this.lang || "en-US";
    const rate = this._clampRate(opts.rate ?? this.rate);
    const pitch = this._resolvePitch(opts.voiceRole, opts.pitch);

    return new Promise((resolve) => {
      let settled = false;
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        if (this._sessionId === session) {
          this._speaking = false;
        }
        resolve(ok);
      };

      try {
        const utter = new window.SpeechSynthesisUtterance(clean);
        utter.lang = targetLang;
        utter.rate = rate;
        utter.pitch = pitch;

        const chosenVoice = this._pickVoice(targetLang, opts.voiceRole);
        if (chosenVoice) {
          utter.voice = chosenVoice;
        }

        // 防呆超時計時器，避免特定行動瀏覽器未觸發 onend 事件
        const estDurationMs = Math.max(4000, Math.round((clean.length / 8) * (1000 / Math.max(0.5, rate))) + 4500);
        const safetyTimer = setTimeout(() => {
          this._activeTimers.delete(safetyTimer);
          if (!settled) {
            if (typeof opts.onEnd === "function") opts.onEnd();
            finish(true);
          }
        }, estDurationMs);
        this._activeTimers.add(safetyTimer);

        utter.onstart = () => {
          if (this._sessionId !== session) return;
          this._speaking = true;
          if (typeof opts.onStart === "function") opts.onStart();
        };

        utter.onend = () => {
          clearTimeout(safetyTimer);
          this._activeTimers.delete(safetyTimer);
          if (this._sessionId === session && typeof opts.onEnd === "function") {
            opts.onEnd();
          }
          finish(this._sessionId === session);
        };

        utter.onerror = (ev) => {
          clearTimeout(safetyTimer);
          this._activeTimers.delete(safetyTimer);
          const errCode = ev && ev.error ? String(ev.error) : "";
          if (errCode !== "interrupted" && errCode !== "canceled") {
            this._notifyFallback("語音播放器暫時無法發聲，您可直接點選文字腳本或解析輔助閱讀。");
            if (this._sessionId === session && typeof opts.onError === "function") {
              opts.onError(ev);
            }
          }
          if (this._sessionId === session && typeof opts.onEnd === "function") {
            opts.onEnd();
          }
          finish(false);
        };

        this._speaking = true;
        synth.speak(utter);
      } catch (err) {
        this._notifyFallback();
        if (typeof opts.onError === "function") opts.onError(err);
        if (typeof opts.onEnd === "function") opts.onEnd();
        finish(false);
      }
    });
  }

  /**
   * 依序朗讀雙人或多人英語對話（支援 Man/Woman 或 Speaker A/B 聲線區隔）
   * @param {Array<{ speaker?: string, text: string }>} turns
   * @param {Object} [opts]
   * @returns {Promise<void>}
   */
  async speakDialogue(turns, opts = {}) {
    const list = Array.isArray(turns) ? turns.filter((t) => t && sanitizeSpeechText(t.text)) : [];
    if (list.length === 0) {
      if (typeof opts.onComplete === "function") opts.onComplete();
      return;
    }

    if (!opts._keepSession) {
      this.stop();
    }
    const session = this._sessionId;
    const pauseMs = Math.max(150, Number(opts.pauseMs ?? 420));

    if (!this.isSupported()) {
      this._notifyFallback();
      for (let i = 0; i < list.length; i += 1) {
        if (this._sessionId !== session) return;
        if (typeof opts.onTurnStart === "function") {
          opts.onTurnStart(i, list[i]);
        }
        const ok = await this._wait(900, session);
        if (!ok) return;
      }
      if (this._sessionId === session && typeof opts.onComplete === "function") {
        opts.onComplete();
      }
      return;
    }

    for (let i = 0; i < list.length; i += 1) {
      if (this._sessionId !== session) return;
      const turn = list[i];
      if (typeof opts.onTurnStart === "function") {
        opts.onTurnStart(i, turn);
      }
      const speakerCode = String(turn.speaker || (i % 2 === 0 ? "M" : "W")).toUpperCase();
      await this.speak(turn.text, {
        _keepSession: true,
        lang: opts.lang || this.lang,
        rate: opts.rate ?? this.rate,
        voiceRole: speakerCode
      });
      if (this._sessionId !== session) return;
      if (i < list.length - 1) {
        const cont = await this._wait(pauseMs, session);
        if (!cont) return;
      }
    }

    if (this._sessionId === session && typeof opts.onComplete === "function") {
      opts.onComplete();
    }
  }

  /**
   * 段落逐句朗讀（支援句次高亮與進度回呼）
   * @param {string} passageText
   * @param {Object} [opts]
   * @returns {Promise<void>}
   */
  async speakParagraphSentences(passageText, opts = {}) {
    const sentences = splitEnglishSentences(passageText);
    if (sentences.length === 0) {
      if (typeof opts.onComplete === "function") opts.onComplete();
      return;
    }

    this.stop();
    const session = this._sessionId;
    const pauseMs = Math.max(120, Number(opts.pauseMs ?? 320));

    for (let i = 0; i < sentences.length; i += 1) {
      if (this._sessionId !== session) return;
      if (typeof opts.onSentenceStart === "function") {
        opts.onSentenceStart(i, sentences[i], sentences.length);
      }
      await this.speak(sentences[i], {
        _keepSession: true,
        lang: opts.lang || this.lang,
        rate: opts.rate ?? this.rate
      });
      if (this._sessionId !== session) return;
      if (i < sentences.length - 1) {
        const cont = await this._wait(pauseMs, session);
        if (!cont) return;
      }
    }

    if (this._sessionId === session && typeof opts.onComplete === "function") {
      opts.onComplete();
    }
  }

  /**
   * 仿會考聽力題播音控制：預設連播 2 遍（含遍次間隔停頓）
   * @param {Object|string} item - 試題物件、題組物件或純文字
   * @param {Object} [opts]
   * @returns {Promise<void>}
   */
  async speakListeningItem(item, opts = {}) {
    this.stop();
    const session = this._sessionId;
    const repeats = Math.max(1, Math.min(3, Number(opts.repeats ?? 2)));
    const betweenPauseMs = Math.max(300, Number(opts.betweenPauseMs ?? 1100));

    const turns = Array.isArray(item?.audioScript)
      ? item.audioScript
      : Array.isArray(item?.turns)
        ? item.turns
        : null;

    const singleText = typeof item === "string"
      ? item
      : item?.audioPrompt || item?.passage || item?.stem || "";

    for (let round = 1; round <= repeats; round += 1) {
      if (this._sessionId !== session) return;
      if (typeof opts.onPlayCountChange === "function") {
        opts.onPlayCountChange(round, repeats);
      }

      if (turns && turns.length > 0) {
        await this.speakDialogue(turns, {
          _keepSession: true,
          lang: opts.lang || this.lang,
          rate: opts.rate ?? this.rate,
          onTurnStart: opts.onTurnStart
        });
      } else if (singleText) {
        await this.speak(singleText, {
          _keepSession: true,
          lang: opts.lang || this.lang,
          rate: opts.rate ?? this.rate
        });
      }

      if (this._sessionId !== session) return;
      if (round < repeats) {
        const cont = await this._wait(betweenPauseMs, session);
        if (!cont) return;
      }
    }

    if (this._sessionId === session && typeof opts.onComplete === "function") {
      opts.onComplete();
    }
  }
}

export const engAudio = new EngAudioService();

export function speakText(text, opts = {}) {
  return engAudio.speak(text, opts);
}

export function stopSpeech() {
  engAudio.stop();
}
