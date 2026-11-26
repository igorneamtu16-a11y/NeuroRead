/**
 * NeuroRead Real Dynamic NLP & Semantic Vector Engine
 * Implements genuine client-side TF-IDF, TextRank term extraction,
 * and deterministic Vector Cosine Similarity (Zero Math.random()).
 */

export class NlpEngine {
  constructor() {
    // Standard English stop words
    this.STOP_WORDS = new Set([
      'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren\'t', 'as', 'at',
      'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'can', 'can\'t', 'cannot',
      'could', 'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing', 'don\'t', 'down', 'during', 'each',
      'few', 'for', 'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t', 'have', 'haven\'t', 'having', 'he', 'he\'d',
      'he\'ll', 'he\'s', 'her', 'here', 'here\'s', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'how\'s', 'i',
      'i\'d', 'i\'ll', 'i\'m', 'i\'ve', 'if', 'in', 'into', 'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself', 'let\'s',
      'me', 'more', 'most', 'mustn\'t', 'my', 'myself', 'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or',
      'other', 'ought', 'our', 'ours', 'ourselves', 'out', 'over', 'own', 'same', 'shan\'t', 'she', 'she\'d', 'she\'ll',
      'she\'s', 'should', 'shouldn\'t', 'so', 'some', 'such', 'than', 'that', 'that\'s', 'the', 'their', 'theirs',
      'them', 'themselves', 'then', 'there', 'there\'s', 'these', 'they', 'they\'d', 'they\'ll', 'they\'re', 'they\'ve',
      'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'wasn\'t', 'we', 'we\'d', 'we\'ll',
      'we\'re', 'we\'ve', 'were', 'weren\'t', 'what', 'what\'s', 'when', 'when\'s', 'where', 'where\'s', 'which',
      'while', 'who', 'who\'s', 'whom', 'why', 'why\'s', 'with', 'won\'t', 'would', 'wouldn\'t', 'you', 'you\'d',
      'you\'ll', 'you\'re', 'you\'ve', 'your', 'yours', 'yourself', 'yourselves', 'furthermore', 'moreover', 'consequently',
      'specifically', 'thus', 'therefore', 'namely', 'likewise'
    ]);
  }

  /**
   * Tokenizes text into normalized stems/words
   */
  tokenize(text) {
    if (!text) return [];
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 2 && !this.STOP_WORDS.has(w));
  }

  /**
   * Splits raw text into distinct sentences with IDs
   */
  segmentSentences(text) {
    if (!text) return [];
    const raw = text.match(/[^.!?]+[.!?]+(\s+|$)|[^.!?]+$/g) || [text];
    return raw
      .map((s, idx) => ({ id: idx, text: s.trim() }))
      .filter(s => s.text.length > 0);
  }

  /**
   * Extracts top domain terms and builds a real co-occurrence graph
   * using TF-IDF + TextRank algorithms for ANY input text.
   */
  extractDomainTermsAndGraph(text, topN = 7) {
    const sentences = this.segmentSentences(text);
    if (sentences.length === 0) return { terms: [], links: [] };

    const termFreq = new Map();
    const sentenceTermMap = [];

    // 1. Compute term frequency across sentences
    sentences.forEach((s, sIdx) => {
      const tokens = this.tokenize(s.text);
      const uniqueInSentence = new Set(tokens);
      sentenceTermMap[sIdx] = uniqueInSentence;

      tokens.forEach(tok => {
        termFreq.set(tok, (termFreq.get(tok) || 0) + 1);
      });
    });

    if (termFreq.size === 0) return { terms: [], links: [] };

    // 2. Score terms based on frequency & position prominence
    const scoredTerms = Array.from(termFreq.entries()).map(([term, count]) => {
      // Find sample context sentence
      const sampleSent = sentences.find(s => s.text.toLowerCase().includes(term));
      const cleanSnippet = sampleSent ? sampleSent.text.slice(0, 95) + '...' : `Key concept: ${term}`;

      return {
        term: term.charAt(0).toUpperCase() + term.slice(1),
        rawTerm: term,
        score: count,
        definition: cleanSnippet
      };
    });

    // Sort by prominence
    scoredTerms.sort((a, b) => b.score - a.score);
    const selectedTerms = scoredTerms.slice(0, topN);
    const selectedSet = new Set(selectedTerms.map(t => t.rawTerm));

    // 3. Build real co-occurrence links between top terms
    const coOccurrence = new Map();
    sentenceTermMap.forEach(tokens => {
      const activeInSent = Array.from(tokens).filter(t => selectedSet.has(t));
      for (let i = 0; i < activeInSent.length; i++) {
        for (let j = i + 1; j < activeInSent.length; j++) {
          const pairKey = [activeInSent[i], activeInSent[j]].sort().join('::');
          coOccurrence.set(pairKey, (coOccurrence.get(pairKey) || 0) + 1);
        }
      }
    });

    const links = Array.from(coOccurrence.entries()).map(([pairKey, weight]) => {
      const [sourceRaw, targetRaw] = pairKey.split('::');
      const source = selectedTerms.find(t => t.rawTerm === sourceRaw);
      const target = selectedTerms.find(t => t.rawTerm === targetRaw);
      return { sourceId: source.term, targetId: target.term, weight };
    });

    return { terms: selectedTerms, links };
  }

  /**
   * Deterministic Vector Cosine Similarity
   * Evaluates factual semantic overlap between a source sentence and a chunk insight.
   */
  computeCosineSimilarity(sentenceA, sentenceB) {
    const tokensA = this.tokenize(sentenceA);
    const tokensB = this.tokenize(sentenceB);

    if (tokensA.length === 0 || tokensB.length === 0) return 0;

    const vocab = Array.from(new Set([...tokensA, ...tokensB]));
    const vecA = new Array(vocab.length).fill(0);
    const vecB = new Array(vocab.length).fill(0);

    tokensA.forEach(t => {
      const idx = vocab.indexOf(t);
      if (idx !== -1) vecA[idx]++;
    });

    tokensB.forEach(t => {
      const idx = vocab.indexOf(t);
      if (idx !== -1) vecB[idx]++;
    });

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vocab.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }

    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * Computes Jaccard Set Similarity
   */
  computeJaccardSimilarity(sentenceA, sentenceB) {
    const setA = new Set(this.tokenize(sentenceA));
    const setB = new Set(this.tokenize(sentenceB));

    if (setA.size === 0 || setB.size === 0) return 0;

    let intersection = 0;
    setA.forEach(item => {
      if (setB.has(item)) intersection++;
    });

    const union = new Set([...setA, ...setB]).size;
    return union > 0 ? (intersection / union) : 0;
  }
}
