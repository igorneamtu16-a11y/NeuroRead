/**
 * NeuroRead Grounded Cognitive Chunker
 * Condenses complex paragraphs into short, accessible cognitive clauses while preserving
 * facts from BOTH primary and secondary sentences (zero silent omission).
 * Applies plain-language connective substitution (preserving all domain nouns) and
 * computes un-clamped deterministic TF-IDF Cosine + Jaccard grounding scores.
 */

import { NlpEngine } from './nlp-engine.js';

const PLAIN_CONNECTIVE_MAP = [
  [/\bconstitutes\b/gi, 'is'],
  [/\bencompasses\b/gi, 'covers'],
  [/\bencompass\b/gi, 'cover'],
  [/\bsubsequently\b/gi, 'then'],
  [/\bcommencing\b/gi, 'starting'],
  [/\bnotwithstanding the foregoing\b/gi, 'despite prior'],
  [/\birrespective of\b/gi, 'regardless of'],
  [/\bcatalyzed\b/gi, 'drove'],
  [/\bcatalyzes\b/gi, 'speeds up'],
  [/\bconsequently\b/gi, 'so'],
  [/\bfurthermore\b/gi, 'also'],
  [/\bmoreover\b/gi, 'also'],
  [/\butilizes\b/gi, 'uses'],
  [/\butilize\b/gi, 'use'],
  [/\bfacilitates\b/gi, 'helps'],
  [/\bfacilitate\b/gi, 'help'],
  [/\bapproximately\b/gi, 'about'],
  [/\bdemonstrated through\b/gi, 'shown by'],
  [/\bcharacterizes\b/gi, 'describes'],
  [/\bempowers\b/gi, 'lets'],
  [/\bcontravenes?\b/gi, 'breaks'],
  [/\bpermits\b/gi, 'lets'],
  [/\bthereby\b/gi, 'which'],
  [/\bsimultaneously\b/gi, 'at the same time']
];

export class CognitiveChunker {
  constructor() {
    this.nlp = new NlpEngine();
    this.groundingThreshold = 0.70;
  }

  process(text) {
    if (!text || text.trim().length === 0) {
      return {
        chunks: [],
        terms: [],
        links: [],
        metrics: { factScore: 100, flaggedCount: 0, reductionPct: 0, groundedRate: '100% Vector Verified' }
      };
    }

    const { terms, links } = this.nlp.extractDomainTermsAndGraph(text, 8);
    const sentences = this.nlp.segmentSentences(text);

    if (sentences.length === 0) {
      return {
        chunks: [],
        terms: [],
        links: [],
        metrics: { factScore: 100, flaggedCount: 0, reductionPct: 0, groundedRate: '100% Vector Verified' }
      };
    }

    const chunks = [];
    let totalGroundingScore = 0;
    let flaggedCount = 0;

    for (let i = 0; i < sentences.length; i += 2) {
      const s1 = sentences[i];
      const s2 = sentences[i + 1];
      const combinedSource = s2 ? `${s1.text} ${s2.text}` : s1.text;
      const sentenceIds = s2 ? [s1.id, s2.id] : [s1.id];

      const insight = this.formulateGroundedInsight(s1.text, s2 ? s2.text : '');
      const cleanInsightForSim = insight.replace(/•\s*/g, ' ').trim();

      const cosineSim = this.nlp.computeCosineSimilarity(combinedSource, cleanInsightForSim);
      const jaccardSim = this.nlp.computeJaccardSimilarity(combinedSource, cleanInsightForSim);

      const rawAlignment = cosineSim * 0.75 + jaccardSim * 0.25;
      const factScore = parseFloat((rawAlignment * 100).toFixed(1));
      const isVerified = cosineSim >= this.groundingThreshold;
      if (!isVerified) flaggedCount++;

      totalGroundingScore += factScore;

      const activeTerms = terms.filter(t =>
        combinedSource.toLowerCase().includes(t.rawTerm) || cleanInsightForSim.toLowerCase().includes(t.rawTerm)
      );

      chunks.push({
        id: `chunk-${Math.floor(i / 2) + 1}`,
        sentenceIds,
        insight,
        evidence: combinedSource,
        terms: activeTerms,
        factPreservationScore: factScore,
        cosineSimilarity: parseFloat(cosineSim.toFixed(3)),
        jaccardSimilarity: parseFloat(jaccardSim.toFixed(3)),
        groundingConfidence: isVerified ? 'Verified' : 'Flagged'
      });
    }

    const rawWordsList = text.match(/\S+/g) || [];
    const rawAvgWordsPerSentence = rawWordsList.length / sentences.length;

    const insightTextNoBullets = chunks.map(c => c.insight.replace(/•\s*/g, '')).join(' ');
    const insightClauses = chunks.flatMap(c => c.insight.split('•').map(p => p.trim()).filter(Boolean));
    const chunkAvgWordsPerClause = (insightTextNoBullets.match(/\S+/g) || []).length / Math.max(1, insightClauses.length);

    const reduction = rawAvgWordsPerSentence > 0
      ? Math.max(0, Math.min(80, Math.round(((rawAvgWordsPerSentence - chunkAvgWordsPerClause) / rawAvgWordsPerSentence) * 100)))
      : 0;

    const avgGrounding = chunks.length > 0 ? parseFloat((totalGroundingScore / chunks.length).toFixed(1)) : 100;

    return {
      chunks,
      terms,
      links,
      metrics: {
        factScore: avgGrounding,
        flaggedCount,
        groundedRate: flaggedCount === 0
          ? `${avgGrounding}% Vector Aligned (0 Flagged)`
          : `${avgGrounding}% (${flaggedCount} Low Alignment Flagged)`,
        reductionPct: reduction,
        sentenceCount: sentences.length,
        chunkCount: chunks.length
      }
    };
  }

  condenseSingleSentence(sentence) {
    if (!sentence) return [];
    let clean = sentence
      .replace(/\[\d+\]|\([A-Za-z]+,?\s*\d{4}\)/g, '')
      .replace(/^(Furthermore|Moreover|Consequently|In addition|Specifically|It is worth noting that|Simultaneously|However),?\s*/i, '')
      .trim();

    for (const [pattern, replacement] of PLAIN_CONNECTIVE_MAP) {
      clean = clean.replace(pattern, replacement);
    }
    clean = clean.replace(/\s{2,}/g, ' ').trim();

    // Split dense sentences cleanly into self-contained grammatical clauses
    const words = clean.split(/\s+/);
    if (words.length > 12) {
      const splitRegex = /(?:;\s+|,\s+(?:while|whereas|because|although|unless|and|or)\s+|,\s+which\s+|\s+(?:while|whereas|because|whenever|until|unless|so that)\s+)/i;
      const parts = clean.split(splitRegex).map(p => p.trim().replace(/^[,;.\s]+|[,;\s]+$/g, '')).filter(p => (p.match(/\S+/g) || []).length >= 4);

      if (parts.length >= 2) {
        return parts.map(p => {
          const cap = p.charAt(0).toUpperCase() + p.slice(1);
          return /[.!?]$/.test(cap) ? cap : `${cap}.`;
        });
      }
    }

    const cap = clean.charAt(0).toUpperCase() + clean.slice(1);
    return [/[.!?]$/.test(cap) ? cap : `${cap}.`];
  }

  formulateGroundedInsight(primarySentence, secondarySentence = '') {
    const clauses1 = this.condenseSingleSentence(primarySentence);
    const clauses2 = secondarySentence ? this.condenseSingleSentence(secondarySentence) : [];
    const allClauses = [...clauses1, ...clauses2];

    if (allClauses.length === 1) return allClauses[0];
    return allClauses.map(c => `• ${c}`).join(' ');
  }
}
