/**
 * NeuroRead Bionic & Saccadic Typography Engine
 * Dynamically computes optimal visual fixations based on word length,
 * syllable morphology, and user-defined fixation strength.
 */

export class BionicEngine {
  constructor(options = {}) {
    this.fixationStrength = options.fixationStrength || 0.45; // 45% default
    this.enabled = true;
  }

  setFixationStrength(strength) {
    this.fixationStrength = Math.max(0.2, Math.min(0.8, strength));
  }

  setEnabled(val) {
    this.enabled = !!val;
  }

  /**
   * Transforms a single word into HTML with bolded fixation letters
   */
  formatWord(word, wordIndex = null, sentenceId = null) {
    if (!word || word.trim().length === 0) return word;

    // Check if the word contains alphanumeric characters
    const cleanMatch = word.match(/^([^\w]*)([\w'-]+)([^\w]*)$/);
    if (!cleanMatch) {
      return word;
    }

    const [_, prefix, coreWord, suffix] = cleanMatch;
    const len = coreWord.length;

    let boldCount = 1;
    if (len === 1) boldCount = 1;
    else if (len <= 3) boldCount = Math.ceil(len * this.fixationStrength);
    else if (len <= 6) boldCount = Math.round(len * this.fixationStrength);
    else boldCount = Math.ceil(len * this.fixationStrength);

    // Clamp bold count
    boldCount = Math.max(1, Math.min(len - 1, boldCount));

    const fixation = coreWord.slice(0, boldCount);
    const rest = coreWord.slice(boldCount);

    const wordAttr = wordIndex !== null ? `data-word-idx="${wordIndex}"` : '';
    const sentAttr = sentenceId !== null ? `data-sentence-id="${sentenceId}"` : '';

    if (!this.enabled) {
      return `${prefix}<span class="bionic-word" ${wordAttr} ${sentAttr}>${coreWord}</span>${suffix}`;
    }

    return `${prefix}<span class="bionic-word" ${wordAttr} ${sentAttr}><strong class="bionic-fixation">${fixation}</strong><span class="bionic-rest">${rest}</span></span>${suffix}`;
  }

  /**
   * Parses raw text into sentences and spans with metadata attributes
   */
  processTextToSpans(rawText) {
    if (!rawText) return '';

    // Split text into paragraphs
    const paragraphs = rawText.split(/\n\s*\n/);
    let globalSentenceIndex = 0;
    let globalWordIndex = 0;

    const formattedParagraphs = paragraphs.map(para => {
      if (!para.trim()) return '';

      // Match sentences with punctuation
      const sentences = para.match(/[^.!?]+[.!?]+(\s+|$)|[^.!?]+$/g) || [para];

      const formattedSentences = sentences.map(sentence => {
        const currentSentenceId = globalSentenceIndex++;
        const tokens = sentence.split(/(\s+)/);

        const formattedTokens = tokens.map(token => {
          if (/^\s+$/.test(token)) {
            return token;
          }
          const formatted = this.formatWord(token, globalWordIndex++, currentSentenceId);
          return formatted;
        }).join('');

        return `<span class="sentence-span" data-sentence-id="${currentSentenceId}">${formattedTokens}</span>`;
      }).join('');

      return `<p>${formattedSentences}</p>`;
    });

    return formattedParagraphs.join('');
  }
}
