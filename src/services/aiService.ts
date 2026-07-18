import type { Difficulty, ScoringResult, ContentLogItem } from '../types';
import { staticPassages, staticTopics } from '../data/staticContent';

// Helper to calculate a simple string hash for IDs
function getStringHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36).substring(0, 8);
}

// Local mock evaluations for testing
function mockEvaluateSWT(passage: string, summary: string): ScoringResult {
  const words = summary.trim().split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;
  
  // Rule checks
  const sentences = summary.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const isOneSentence = sentences.length === 1;
  const hasCapitalStart = /^[A-Z]/.test(summary.trim());
  const hasPeriodEnd = /[.!?]$/.test(summary.trim());
  
  // Grade calculations
  let contentScore = 2; // out of 2
  let formScore = 1; // out of 1
  let grammarScore = 2; // out of 2
  let vocabularyScore = 2; // out of 2
  
  const mistakes: any[] = [];
  
  // Word count check
  if (wordCount < 5 || wordCount > 75) {
    formScore = 0;
    mistakes.push({
      type: 'form',
      original: `${wordCount} words`,
      correction: '5 to 75 words',
      explanation: `PTE rules require the summary to be between 5 and 75 words. Your summary contains ${wordCount} words.`
    });
  }
  
  // Sentence structure check
  if (!isOneSentence) {
    formScore = 0;
    mistakes.push({
      type: 'form',
      original: `${sentences.length} sentences`,
      correction: 'Exactly 1 sentence',
      explanation: 'Your summary contains multiple sentences. PTE SWT requires a single, continuous sentence joined by conjunctions and punctuation.'
    });
  }
  
  if (!hasCapitalStart && summary.length > 0) {
    grammarScore = Math.max(0, grammarScore - 1);
    mistakes.push({
      type: 'grammar',
      original: summary.trim().substring(0, 10) + '...',
      correction: summary.trim().substring(0, 1).toUpperCase() + summary.trim().substring(1, 10) + '...',
      explanation: 'A sentence must start with a capital letter.'
    });
  }
  
  if (!hasPeriodEnd && summary.length > 0) {
    grammarScore = Math.max(0, grammarScore - 1);
    mistakes.push({
      type: 'grammar',
      original: summary.substring(summary.length - 5),
      correction: summary.substring(summary.length - 5) + '.',
      explanation: 'A sentence must end with a terminal punctuation mark (period).'
    });
  }

  // Simulate a random grammar/spelling mistake if text is long enough to feel realistic
  if (summary.toLowerCase().includes(' it ') && !summary.toLowerCase().includes(' it is ')) {
    // Just a placeholder mock mistake to demonstrate functionality
    mistakes.push({
      type: 'grammar',
      original: 'it help',
      correction: 'it helps',
      explanation: 'Subject-verb agreement: "it" is singular, so the verb "help" requires the suffix "-s".'
    });
    grammarScore = Math.max(0, grammarScore - 1);
  }
  
  // Vocabulary check - repeated source words excessively
  const repeatedWords = ['important', 'develop', 'education', 'benefit'];
  let repeatCount = 0;
  repeatedWords.forEach(w => {
    const regex = new RegExp(`\\b${w}\\b`, 'gi');
    const matches = summary.match(regex);
    if (matches && matches.length > 3) {
      repeatCount++;
    }
  });
  
  if (repeatCount > 0) {
    vocabularyScore = Math.max(0, vocabularyScore - 1);
    mistakes.push({
      type: 'vocabulary',
      original: 'repeated vocabulary words',
      correction: 'Use synonyms (e.g. advantages instead of benefits)',
      explanation: 'Try to paraphrase source text keywords to demonstrate a broader vocabulary range.'
    });
  }
  
  // Content check - check for keywords in passage
  const keywords = ['learning', 'phone', 'work', 'technology', 'ocean', 'environment', 'choice', 'economic', 'intelligence'];
  const matchedKeywords = keywords.filter(kw => passage.toLowerCase().includes(kw) && summary.toLowerCase().includes(kw));
  if (matchedKeywords.length === 0 && summary.length > 20) {
    contentScore = 1;
    mistakes.push({
      type: 'content',
      original: summary.substring(0, Math.min(summary.length, 30)) + '...',
      correction: 'Integrate the main topic keyword from the passage.',
      explanation: 'The summary fails to mention or closely link to the core topic of the passage.'
    });
  }
  
  // PTE overall score math (SWT max: content=2, form=1, grammar=2, vocab=2 = 7 total rubric points)
  // Let's scale 7 rubric points to PTE's 0-90 scale: (rubric_sum / 7) * 90
  const rubricSum = contentScore + formScore + grammarScore + vocabularyScore;
  const overallScore = Math.round((rubricSum / 7) * 90);
  
  return {
    overall_score: overallScore,
    content_score: contentScore,
    form_score: formScore,
    grammar_score: grammarScore,
    vocabulary_score: vocabularyScore,
    word_count: wordCount,
    is_one_sentence: isOneSentence,
    mistakes,
    model_summary_example: 'Although e-learning offers flexibility, cost savings, and course variety for global students, it also requires self-discipline and lacks the face-to-face interaction of traditional classrooms.',
    overall_feedback: `Your summary contains ${wordCount} words. ` + 
      (rubricSum === 7 
        ? "Excellent work! Your summary captures the core theme in a single, well-structured sentence." 
        : "Good attempt, but focus on joining ideas with coordinate or subordinate conjunctions (and, but, although, because) to maintain a strict single-sentence format.")
  };
}

function mockEvaluateEssay(_topic: string, essay: string): ScoringResult {
  const words = essay.trim().split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;
  
  // Structure check: Paragraph count (double spacing splits paragraphs)
  const paragraphs = essay.split(/\n\s*\n/).filter(p => p.trim().length > 0);
  
  let contentScore = 3; // out of 3
  let formScore = 2; // out of 2
  let structureScore = 2; // out of 2
  let grammarScore = 2; // out of 2
  let vocabularyScore = 2; // out of 2
  let spellingScore = 2; // out of 2
  
  const mistakes: any[] = [];
  
  // Form score check (Word count 200-300)
  if (wordCount < 120 || wordCount > 380) {
    formScore = 0;
    mistakes.push({
      type: 'form',
      original: `${wordCount} words`,
      correction: '200 to 300 words',
      explanation: `PTE essays must be between 200 and 300 words. Submitting ${wordCount} words incurs a significant penalty.`
    });
  } else if (wordCount < 200 || wordCount > 300) {
    formScore = 1;
    mistakes.push({
      type: 'form',
      original: `${wordCount} words`,
      correction: '200 to 300 words',
      explanation: 'You are slightly outside the optimal 200-300 word range. Keep your response within limits to maximize your score.'
    });
  }
  
  // Structure score check (Requires Intro, 2 Body Paragraphs, and Conclusion)
  if (paragraphs.length < 3) {
    structureScore = 0;
    mistakes.push({
      type: 'structure',
      original: `${paragraphs.length} paragraph(s) detected`,
      correction: 'Use 4-paragraph structure',
      explanation: 'Your essay lacks appropriate structure. Ensure you write a distinct Introduction, at least two Body Paragraphs, and a clear Conclusion separated by blank lines.'
    });
  } else if (paragraphs.length === 3) {
    structureScore = 1;
    mistakes.push({
      type: 'structure',
      original: '3 paragraphs detected',
      correction: '4 paragraphs (Intro, Body 1, Body 2, Conclusion)',
      explanation: 'To improve flow, divide your supporting arguments into two separate body paragraphs.'
    });
  }
  
  // Grammar check
  if (essay.toLowerCase().includes(' affect ') && essay.toLowerCase().includes(' effect ')) {
    // Just a sample mock mistake
  } else if (essay.length > 50) {
    // Add a common grammar mistake to demonstrate logs
    mistakes.push({
      type: 'grammar',
      original: 'should to be',
      correction: 'should be',
      explanation: 'Modal verbs (should, must, can) must be followed by a bare infinitive (be, do, have) without the preposition "to".'
    });
    grammarScore = 1;
  }
  
  // Spelling check
  const commonMisspellings = [
    { wrong: 'goverment', right: 'government' },
    { wrong: 'enviroment', right: 'environment' },
    { wrong: 'technolgy', right: 'technology' },
    { wrong: 'speling', right: 'spelling' },
    { wrong: 'recieve', right: 'receive' },
  ];
  
  let spellErrors = 0;
  commonMisspellings.forEach(m => {
    if (essay.toLowerCase().includes(m.wrong)) {
      spellErrors++;
      mistakes.push({
        type: 'spelling',
        original: m.wrong,
        correction: m.right,
        explanation: `Spelling error: "${m.wrong}" should be spelled "${m.right}".`
      });
    }
  });
  
  if (spellErrors > 0) {
    spellingScore = Math.max(0, spellingScore - spellErrors);
  }
  
  // Content check: Check if essay is too short
  if (wordCount < 100) {
    contentScore = 1;
    structureScore = 0;
    grammarScore = Math.min(1, grammarScore);
    vocabularyScore = Math.min(1, vocabularyScore);
  }
  
  // Rubric sum: content (3) + form (2) + structure (2) + grammar (2) + vocab (2) + spelling (2) = 13 max points
  const rubricSum = contentScore + formScore + structureScore + grammarScore + vocabularyScore + spellingScore;
  const overallScore = Math.round((rubricSum / 13) * 90);
  
  return {
    overall_score: overallScore,
    content_score: contentScore,
    form_score: formScore,
    grammar_score: grammarScore,
    vocabulary_score: vocabularyScore,
    structure_score: structureScore,
    spelling_score: spellingScore,
    word_count: wordCount,
    position_clear: wordCount > 150,
    mistakes,
    overall_feedback: `Your essay has a word count of ${wordCount} and is organized in ${paragraphs.length} paragraphs. ` +
      (rubricSum >= 11 
        ? "Excellent essay development! Your argument is coherent and utilizes strong linking words." 
        : "Work on structuring your ideas clearly. Focus on writing a strong thesis statement in the introduction and linking body paragraphs with cohesive devices like 'Furthermore', 'Consequently', and 'In contrast'.")
  };
}

// Call Claude API via Vite local server proxy
async function callClaudeAPI(apiKey: string, systemPrompt: string, userPrompt: string): Promise<string> {
  try {
    const response = await fetch('/api/anthropic/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true' // Allow direct browser access through dev proxy
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1500,
        temperature: 0.2,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt
          }
        ]
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API Error (${response.status}): ${errorText || response.statusText}`);
    }
    
    const data = await response.json();
    if (data.content && data.content[0] && data.content[0].text) {
      return data.content[0].text;
    }
    throw new Error('Unexpected Claude API response format');
  } catch (error: any) {
    console.error('Claude API call failed:', error);
    throw error;
  }
}

// PARSING UTILITY
function extractJSONFromText(text: string): any {
  try {
    // Attempt standard parse first
    return JSON.parse(text.trim());
  } catch (e) {
    // Find json boundaries
    const startIdx = text.indexOf('{');
    const endIdx = text.lastIndexOf('}');
    if (startIdx !== -1 && endIdx !== -1) {
      const candidate = text.substring(startIdx, endIdx + 1);
      try {
        return JSON.parse(candidate);
      } catch (innerError) {
        throw new Error('Failed to parse JSON content returned by the AI: ' + innerError);
      }
    }
    throw new Error('No JSON block found in the response');
  }
}

// EXPORTED SERVICES

export async function evaluateSWT(
  apiKey: string,
  passage: string,
  summary: string,
  apiMode: 'live' | 'mock'
): Promise<ScoringResult> {
  if (apiMode === 'mock' || !apiKey) {
    // Return mock evaluations locally
    return new Promise((resolve) => {
      setTimeout(() => resolve(mockEvaluateSWT(passage, summary)), 1000);
    });
  }
  
  const systemPrompt = `You are an official PTE Academic English Exam Scorer. You will grade the user's Summarize Written Text (SWT) submission.
You must score the summary strictly according to the PTE Academic Rubric below. Return ONLY a valid JSON object. Do not include markdown code block syntax (like \`\`\`json) or any conversational text.

SWT Rubric:
1. Content (0-2 points):
   - 2 points: Provides a good summary of the text, containing all the main points and key supporting ideas.
   - 1 point: Focuses on minor details or misses key ideas.
   - 0 points: Misrepresents the main theme or misses the topic entirely.
2. Form (0-1 points):
   - 1 point: Exactly ONE sentence, between 5 and 75 words.
   - 0 points: Multiple sentences, OR fewer than 5 words, OR more than 75 words. (Strict binary check)
3. Grammar (0-2 points):
   - 2 points: Has correct grammatical structure, subject-verb agreement, proper tenses, punctuation, and articles.
   - 1 point: Reasonable grammatical structure but has 1-2 errors that do not hinder communication.
   - 0 points: Multiple errors that obscure meaning.
4. Vocabulary (0-2 points):
   - 2 points: Appropriate word choice, good use of synonyms, no repetitive copy-pasting of source text without reason.
   - 1 point: Simple vocabulary, minor word form errors, or repetitive terms.
   - 0 points: Severe errors in vocabulary selection or heavy copy-pasting.

Overall Score Calculation:
- Sum the rubric scores (Max = 7).
- Convert to official PTE scale (0-90): Score = Math.round((rubricSum / 7) * 90).

JSON Output Schema:
{
  "overall_score": 0-90,
  "content_score": 0-2,
  "form_score": 0-1,
  "grammar_score": 0-2,
  "vocabulary_score": 0-2,
  "word_count": number,
  "is_one_sentence": true/false,
  "mistakes": [
    { "type": "grammar/vocabulary/form/content", "original": "original phrase with error", "correction": "corrected phrase", "explanation": "grammatical explanation of why it was wrong and how to fix it" }
  ],
  "model_summary_example": "a strong sample summary for comparison",
  "overall_feedback": "2-3 sentence coaching note on strengths and weaknesses"
}`;

  const userPrompt = `Passage:
${passage}

User's Submitted Summary:
${summary}`;

  const rawResult = await callClaudeAPI(apiKey, systemPrompt, userPrompt);
  return extractJSONFromText(rawResult);
}

export async function evaluateEssay(
  apiKey: string,
  topic: string,
  promptType: string,
  essay: string,
  apiMode: 'live' | 'mock'
): Promise<ScoringResult> {
  if (apiMode === 'mock' || !apiKey) {
    return new Promise((resolve) => {
      setTimeout(() => resolve(mockEvaluateEssay(topic, essay)), 1200);
    });
  }

  const systemPrompt = `You are an official PTE Academic English Exam Scorer. You will grade the user's Essay submission.
You must score the essay strictly according to the PTE Academic Rubric below. Return ONLY a valid JSON object. Do not include markdown code block syntax (like \`\`\`json) or any conversational text.

Essay Rubric:
1. Content (0-3 points):
   - 3 points: Addresses prompt fully, takes a clear position, develops ideas with relevant examples.
   - 2 points: Addresses most of the prompt, position is mostly clear, good ideas.
   - 1 point: Minimal development, weak position or off-topic elements.
   - 0 points: Completely off-topic or fails to formulate arguments.
2. Form (0-2 points):
   - 2 points: Word count between 200 and 300 words.
   - 1 point: Word count between 120-199 words OR 301-380 words.
   - 0 points: Fewer than 120 words OR more than 380 words.
3. Development, Structure & Coherence (0-2 points):
   - 2 points: Logical paragraphing (e.g. Intro, 2 Body paragraphs, Conclusion), effective linking words, clear transitions.
   - 1 point: Basic paragraph structure but lacks smooth transitions or has weak organization.
   - 0 points: Disorganized, no logical paragraph breaks, lack of cohesion.
4. Grammar (0-2 points):
   - 2 points: Consistent control of complex grammar, subject-verb agreement, tense stability, articles, and prepositions.
   - 1 point: Good grammar but contains 1-3 minor errors that do not affect overall readability.
   - 0 points: Systematic errors that impede comprehension.
5. Vocabulary Range (0-2 points):
   - 2 points: Uses a wide range of academic vocabulary, precise word forms, correct collocations, avoids repetition.
   - 1 point: Simple vocabulary, repetitive words, or minor word-form slips.
   - 0 points: Inappropriate language, repetitive terms, lack of academic tone.
6. Spelling (0-2 points):
   - 2 points: No spelling errors.
   - 1 point: 1-2 minor spelling errors.
   - 0 points: 3 or more spelling errors.

Overall Score Calculation:
- Sum the rubric scores (Max = 13).
- Convert to official PTE scale (0-90): Score = Math.round((rubricSum / 13) * 90).

JSON Output Schema:
{
  "overall_score": 0-90,
  "content_score": 0-3,
  "form_score": 0-2,
  "structure_score": 0-2,
  "grammar_score": 0-2,
  "vocabulary_score": 0-2,
  "spelling_score": 0-2,
  "word_count": number,
  "position_clear": true/false,
  "mistakes": [
    { "type": "grammar/vocabulary/spelling/structure", "original": "original phrase/word", "correction": "corrected word/phrase", "explanation": "detailed correction notes" }
  ],
  "overall_feedback": "coaching note detailing the biggest area of improvement for the student"
}`;

  const userPrompt = `Topic Prompt:
${topic}
Prompt Type: ${promptType}

User's Submitted Essay:
${essay}`;

  const rawResult = await callClaudeAPI(apiKey, systemPrompt, userPrompt);
  return extractJSONFromText(rawResult);
}

// DYNAMIC CONTENT GENERATION SERVICES

export async function generateSWT(
  apiKey: string,
  usedLog: ContentLogItem[],
  difficulty: Difficulty,
  apiMode: 'live' | 'mock'
): Promise<{ title: string; text: string; difficulty: Difficulty; theme: string; id: string; modelSummary: string }> {
  
  // Collect previously used titles to prevent repetition
  const usedTitles = usedLog.filter(item => item.type === 'swt').map(item => item.title);
  
  // MOCK MODE FALLBACK
  if (apiMode === 'mock' || !apiKey) {
    // Try to find a static passage not used yet
    const unused = staticPassages.filter(p => p.difficulty === difficulty && !usedTitles.includes(p.title));
    
    if (unused.length > 0) {
      const selected = unused[Math.floor(Math.random() * unused.length)];
      return {
        id: selected.id,
        title: selected.title,
        difficulty: selected.difficulty,
        theme: selected.theme,
        text: selected.text,
        modelSummary: selected.modelSummary
      };
    }
    
    // If all used, rotate from static list to ensure continuity, generating a fresh ID
    const matches = staticPassages.filter(p => p.difficulty === difficulty);
    const selected = matches[Math.floor(Math.random() * matches.length)];
    const newId = `swt-mock-gen-${getStringHash(selected.title + Date.now())}`;
    return {
      id: newId,
      title: `${selected.title} (Practice B)`,
      difficulty: selected.difficulty,
      theme: selected.theme,
      text: selected.text.replace(/e-learning|smartphones|remote work/i, (match) => `${match} trends`),
      modelSummary: selected.modelSummary
    };
  }

  // LIVE AI GENERATION
  const domains = ['science', 'education', 'environment', 'technology', 'business', 'history', 'psychology', 'culture'];
  const randomDomain = domains[Math.floor(Math.random() * domains.length)];
  
  const systemPrompt = `You are a curriculum developer for PTE Academic English Exam preparation materials.
Your task is to generate a reading passage for Summarize Written Text (SWT) practice.
You must return ONLY a valid JSON object. Do not include markdown code block markers or extra chat text.

Difficulty Guidelines:
- Easy: Simple, popular topics (e.g. smartphones, online classes). Sentence structure is direct. 200 words.
- Medium: Standard academic reporting (e.g. environment, deep-sea exploration). Compound/complex sentences. 220-250 words.
- Hard: Abstract topics (e.g. behavioral economics, ethics of AI, philosophy of mind). Dense syntax, clauses. 250-300 words.

JSON Output Schema:
{
  "title": "Short descriptive academic title",
  "theme": "one word theme category matching the topic",
  "text": "The full reading passage, written in professional academic style, matching difficulty rules.",
  "modelSummary": "A perfect one-sentence summary (5 to 75 words) that captures the main point and key supporting details."
}`;

  const userPrompt = `Generate a fresh, unique ${difficulty.toUpperCase()} level academic passage on a theme like ${randomDomain}.
CRITICAL - NO TOPIC REPETITION: Do not generate a topic that overlaps or duplicates any of these already-used titles:
[${usedTitles.join(', ')}]

Please choose a completely different angle, theme, or topic domain to ensure no overlap.`;

  const rawResult = await callClaudeAPI(apiKey, systemPrompt, userPrompt);
  const parsed = extractJSONFromText(rawResult);
  
  return {
    id: `swt-ai-${getStringHash(parsed.title)}`,
    title: parsed.title,
    difficulty,
    theme: parsed.theme || randomDomain,
    text: parsed.text,
    modelSummary: parsed.modelSummary
  };
}

export async function generateEssay(
  apiKey: string,
  usedLog: ContentLogItem[],
  difficulty: Difficulty,
  apiMode: 'live' | 'mock'
): Promise<{ title: string; prompt: string; difficulty: Difficulty; theme: string; id: string; type: any; guidingPoints: string[] }> {
  
  const usedTitles = usedLog.filter(item => item.type === 'essay').map(item => item.title);
  
  // MOCK MODE FALLBACK
  if (apiMode === 'mock' || !apiKey) {
    const unused = staticTopics.filter(t => t.difficulty === difficulty && !usedTitles.includes(t.title));
    
    if (unused.length > 0) {
      const selected = unused[Math.floor(Math.random() * unused.length)];
      return {
        id: selected.id,
        title: selected.title,
        difficulty: selected.difficulty,
        theme: selected.theme,
        type: selected.type,
        prompt: selected.prompt,
        guidingPoints: selected.guidingPoints
      };
    }
    
    // Fallback rotation
    const matches = staticTopics.filter(t => t.difficulty === difficulty);
    const selected = matches[Math.floor(Math.random() * matches.length)];
    const newId = `essay-mock-gen-${getStringHash(selected.title + Date.now())}`;
    return {
      id: newId,
      title: `${selected.title} (Alt)`,
      difficulty: selected.difficulty,
      theme: selected.theme,
      type: selected.type,
      prompt: `${selected.prompt} (Discuss modern aspects of this issue.)`,
      guidingPoints: [...selected.guidingPoints, 'Provide alternative solutions for the current decade']
    };
  }

  // LIVE AI GENERATION
  const themes = ['technology', 'education', 'environment', 'government policy', 'work/career', 'society', 'health', 'ethics', 'economics', 'culture'];
  const types = ['Agree/Disagree', 'Advantage/Disadvantage', 'Cause/Solution', 'Opinion/Discussion'];
  const randomTheme = themes[Math.floor(Math.random() * themes.length)];
  const randomType = types[Math.floor(Math.random() * types.length)];

  const systemPrompt = `You are a curriculum developer for PTE Academic English Exam preparation materials.
Your task is to generate a PTE Essay prompt.
You must return ONLY a valid JSON object. Do not include markdown code block markers or extra chat text.

Difficulty Guidelines:
- Easy: Familiar, concrete topics (e.g. social media, physical stores, junk food). Guiding points are direct.
- Medium: Standard PTE exam topics (e.g. university funding, automation, city expansion). Guiding points require logic.
- Hard: Abstract, multi-sided topics (e.g. Universal Basic Income, AGI safety moratorium, privatization of space).

JSON Output Schema:
{
  "title": "Short descriptive topic title",
  "theme": "one word theme category",
  "type": "Agree/Disagree" or "Advantage/Disadvantage" or "Cause/Solution" or "Opinion/Discussion",
  "prompt": "The full essay prompt question exactly in PTE exam style.",
  "guidingPoints": [
    "Guideline 1 for the user to consider",
    "Guideline 2",
    "Guideline 3",
    "Guideline 4"
  ]
}`;

  const userPrompt = `Generate a fresh, unique ${difficulty.toUpperCase()} level essay prompt.
Prompt Type should be: ${randomType}
Theme should be related to: ${randomTheme}

CRITICAL - NO TOPIC REPETITION: Do not generate a topic that overlaps or duplicates any of these already-used titles:
[${usedTitles.join(', ')}]

Please choose a completely different angle, theme, or argument to ensure no overlap.`;

  const rawResult = await callClaudeAPI(apiKey, systemPrompt, userPrompt);
  const parsed = extractJSONFromText(rawResult);

  return {
    id: `essay-ai-${getStringHash(parsed.title)}`,
    title: parsed.title,
    difficulty,
    theme: parsed.theme || randomTheme,
    type: parsed.type || randomType,
    prompt: parsed.prompt,
    guidingPoints: parsed.guidingPoints || []
  };
}

// ==========================================
// NEW GRAMMAR ACTIVITIES BANKS & UTILITIES
// ==========================================

const VOCAB_BANK = {
  easy: [
    "happy", "brave", "quickly", "always", "friend", "school", "learning", "simple",
    "garden", "climate", "market", "coffee", "music", "family", "travel", "healthy"
  ],
  medium: [
    "diligent", "acquire", "frequent", "mitigate", "benefit", "analyze", "resolve",
    "evident", "innovate", "adapt", "sustain", "conduct", "diverse", "crucial", "reveal"
  ],
  hard: [
    "ephemeral", "ubiquitous", "obfuscate", "pragmatic", "capricious", "resilient",
    "paradox", "paternalistic", "proliferation", "moratorium", "adversity", "cognitive",
    "dilemma", "autonomy", "heuristic", "reconcile"
  ]
};

interface MockTransformationDrill {
  id: string;
  difficulty: Difficulty;
  category: string;
  base: string;
  task: string;
  ideal: string;
  alternatives: string[];
}

const TRANSFORMATION_BANK: MockTransformationDrill[] = [
  {
    id: 'trans-1',
    difficulty: 'easy',
    category: 'passive_voice_formation',
    base: 'The dog chased the cat.',
    task: 'Change from Active to Passive voice',
    ideal: 'The cat was chased by the dog.',
    alternatives: ['the cat was chased by the dog', 'cat was chased by dog']
  },
  {
    id: 'trans-2',
    difficulty: 'easy',
    category: 'reported_speech_tense',
    base: 'She said, "I am tired."',
    task: 'Change from Direct to Reported/Indirect speech',
    ideal: 'She said that she was tired.',
    alternatives: ['she said she was tired', 'she said that she was tired.']
  },
  {
    id: 'trans-3',
    difficulty: 'easy',
    category: 'double_negative',
    base: 'He drinks coffee every morning.',
    task: 'Change to Negative form',
    ideal: 'He does not drink coffee every morning.',
    alternatives: ['he doesnt drink coffee every morning', 'he does not drink coffee every morning.']
  },
  {
    id: 'trans-4',
    difficulty: 'easy',
    category: 'word_order_question',
    base: 'They will arrive tomorrow.',
    task: 'Change to a Question form starting with "Will"',
    ideal: 'Will they arrive tomorrow?',
    alternatives: ['will they arrive tomorrow', 'will they arrive tomorrow?']
  },
  {
    id: 'trans-5',
    difficulty: 'easy',
    category: 'tense_inconsistency',
    base: 'I write a letter.',
    task: 'Change tense to Present Perfect',
    ideal: 'I have written a letter.',
    alternatives: ['i have written a letter', 'i have written a letter.']
  },
  {
    id: 'trans-6',
    difficulty: 'medium',
    category: 'passive_voice_formation',
    base: 'The manager approved the project proposal yesterday.',
    task: 'Change from Active to Passive voice',
    ideal: 'The project proposal was approved by the manager yesterday.',
    alternatives: ['the project proposal was approved by the manager yesterday', 'project proposal was approved by manager yesterday']
  },
  {
    id: 'trans-7',
    difficulty: 'medium',
    category: 'reported_speech_tense',
    base: 'He asked, "Where are you going?"',
    task: 'Change from Direct to Reported/Indirect speech',
    ideal: 'He asked where I was going.',
    alternatives: ['he asked where i was going', 'he asked where they were going', 'he asked where he was going']
  },
  {
    id: 'trans-8',
    difficulty: 'medium',
    category: 'tense_inconsistency',
    base: 'She has been working here for five years.',
    task: 'Change tense to Past Perfect Continuous',
    ideal: 'She had been working here for five years.',
    alternatives: ['she had been working here for five years', 'she had been working here for 5 years']
  },
  {
    id: 'trans-9',
    difficulty: 'medium',
    category: 'passive_voice_formation',
    base: 'We must finish this task before Friday.',
    task: 'Change from Active to Passive voice',
    ideal: 'This task must be finished before Friday.',
    alternatives: ['this task must be finished before friday', 'task must be finished before friday']
  },
  {
    id: 'trans-10',
    difficulty: 'medium',
    category: 'word_order_question',
    base: 'The company launched the new product line.',
    task: 'Change to Question form starting with "Did"',
    ideal: 'Did the company launch the new product line?',
    alternatives: ['did the company launch the new product line', 'did the company launch the new product line?']
  },
  {
    id: 'trans-11',
    difficulty: 'hard',
    category: 'passive_voice_formation',
    base: 'The committee will have evaluated all applications by next week.',
    task: 'Change from Active to Passive voice',
    ideal: 'All applications will have been evaluated by the committee by next week.',
    alternatives: ['all applications will have been evaluated by the committee by next week', 'all applications will have been evaluated by the committee by next week.']
  },
  {
    id: 'trans-12',
    difficulty: 'hard',
    category: 'reported_speech_tense',
    base: 'The professor told us, "Do not submit the assignment late."',
    task: 'Change from Direct to Reported/Indirect speech',
    ideal: 'The professor told us not to submit the assignment late.',
    alternatives: ['the professor told us not to submit the assignment late', 'the professor told us to not submit the assignment late']
  },
  {
    id: 'trans-13',
    difficulty: 'hard',
    category: 'preposition_error',
    base: 'We rarely witness such extraordinary musical performances in this small town.',
    task: 'Rewrite starting with "Rarely" (use Subject-Auxiliary Inversion)',
    ideal: 'Rarely do we witness such extraordinary musical performances in this small town.',
    alternatives: ['rarely do we witness such extraordinary musical performances in this small town', 'rarely do we witness such extraordinary performances in this small town']
  },
  {
    id: 'trans-14',
    difficulty: 'hard',
    category: 'tense_inconsistency',
    base: 'If she had studied harder, she would have passed the exam.',
    task: 'Change to a First Conditional structure (If + Present Simple, will + verb)',
    ideal: 'If she studies harder, she will pass the exam.',
    alternatives: ['if she studies harder she will pass the exam', 'if she studies harder, she will pass the exam.']
  },
  {
    id: 'trans-15',
    difficulty: 'hard',
    category: 'passive_voice_formation',
    base: 'The government has implemented strict policies to combat inflation.',
    task: 'Change to Passive Voice (Negative form: has NOT been...)',
    ideal: 'Strict policies have not been implemented by the government to combat inflation.',
    alternatives: ['strict policies have not been implemented by the government to combat inflation', 'strict policies have not been implemented by government to combat inflation.']
  }
];

interface MockErrorCorrection {
  id: string;
  difficulty: Difficulty;
  category: string;
  wrongSentence: string;
  wrongPart: string;
  correction: string;
  explanation: string;
}

const ERROR_CORRECTION_BANK: MockErrorCorrection[] = [
  {
    id: 'err-1',
    difficulty: 'easy',
    category: 'subject_verb_agreement',
    wrongSentence: 'The group of students are studying in the library.',
    wrongPart: 'are',
    correction: 'is',
    explanation: 'The subject "group" is singular, so it requires the singular verb "is".'
  },
  {
    id: 'err-2',
    difficulty: 'easy',
    category: 'incorrect_conjunction',
    wrongSentence: 'Although she worked hard, but she did not pass the test.',
    wrongPart: ', but she',
    correction: ', she',
    explanation: 'Do not use both "Although" and "but" in the same sentence.'
  },
  {
    id: 'err-3',
    difficulty: 'easy',
    category: 'modal_infinitive',
    wrongSentence: 'I must to finish my homework before going out.',
    wrongPart: 'must to finish',
    correction: 'must finish',
    explanation: 'Modal verbs like "must" take a bare infinitive without the preposition "to".'
  },
  {
    id: 'err-4',
    difficulty: 'easy',
    category: 'preposition_error',
    wrongSentence: 'He has been living in Tokyo since three years.',
    wrongPart: 'since three years',
    correction: 'for three years',
    explanation: 'Use "for" to describe a duration of time (three years) and "since" for a specific starting point.'
  },
  {
    id: 'err-5',
    difficulty: 'easy',
    category: 'spelling_homophone',
    wrongSentence: 'The new rules had a negative effect on there motivation.',
    wrongPart: 'there',
    correction: 'their',
    explanation: 'Confusing homophones: "there" refers to a place, while "their" is the possessive pronoun.'
  },
  {
    id: 'err-6',
    difficulty: 'medium',
    category: 'subject_verb_agreement',
    wrongSentence: 'The quality of the research papers have improved significantly.',
    wrongPart: 'have',
    correction: 'has',
    explanation: 'The subject "quality" is singular, so it requires the singular verb "has".'
  },
  {
    id: 'err-7',
    difficulty: 'medium',
    category: 'reported_speech_tense',
    wrongSentence: 'She told me yesterday that she will visit us next week.',
    wrongPart: 'will',
    correction: 'would',
    explanation: 'In reported speech with a past-tense reporting verb, "will" should backshift to "would".'
  },
  {
    id: 'err-8',
    difficulty: 'medium',
    category: 'count_noncount_noun',
    wrongSentence: 'The library contains many useful informations for students.',
    wrongPart: 'many useful informations',
    correction: 'much useful information',
    explanation: '"Information" is uncountable. It cannot be pluralized and should be paired with "much", not "many".'
  },
  {
    id: 'err-9',
    difficulty: 'medium',
    category: 'parallelism_error',
    wrongSentence: 'The job requires writing reports, analyzing data, and to attend meetings.',
    wrongPart: 'to attend',
    correction: 'attending',
    explanation: 'All items in a list must be parallel. Since the first two are gerunds, the third must also be a gerund.'
  },
  {
    id: 'err-10',
    difficulty: 'medium',
    category: 'gerund_infinitive',
    wrongSentence: 'They decided avoiding the busy highway during rush hour.',
    wrongPart: 'avoiding',
    correction: 'to avoid',
    explanation: 'The verb "decide" must be followed by an infinitive ("to avoid"), not a gerund.'
  },
  {
    id: 'err-11',
    difficulty: 'hard',
    category: 'dangling_modifier',
    wrongSentence: 'Entering the classroom, the teacher\'s voice startled the students.',
    wrongPart: 'Entering the classroom, the teacher\'s voice',
    correction: 'Entering the classroom, the teacher',
    explanation: 'The modifying phrase "Entering the classroom" describes the teacher, not the teacher\'s voice.'
  },
  {
    id: 'err-12',
    difficulty: 'hard',
    category: 'double_negative',
    wrongSentence: 'She could not scarcely believe her eyes when she saw the results.',
    wrongPart: 'could not scarcely',
    correction: 'could scarcely',
    explanation: 'Double negative. "Scarcely" is already negative, so "could not" is grammatically incorrect.'
  },
  {
    id: 'err-13',
    difficulty: 'hard',
    category: 'word_choice_collocation',
    wrongSentence: 'We made a research to understand the economic impacts of the policy.',
    wrongPart: 'made a research',
    correction: 'conducted research',
    explanation: '"Research" is uncountable and collocates with verbs like "conduct", not "make".'
  },
  {
    id: 'err-14',
    difficulty: 'hard',
    category: 'comparative_superlative',
    wrongSentence: 'Of the three options, this one is the more cost-effective.',
    wrongPart: 'more',
    correction: 'most',
    explanation: 'When comparing three or more items, use the superlative form "most".'
  },
  {
    id: 'err-15',
    difficulty: 'hard',
    category: 'adjective_adverb_confusion',
    wrongSentence: 'The team performed good despite having very little time to prepare.',
    wrongPart: 'good',
    correction: 'well',
    explanation: 'Use the adverb "well" to modify the action verb "performed", rather than the adjective "good".'
  }
];

interface MockQuestionDrill {
  id: string;
  difficulty: Difficulty;
  category: string;
  statement: string;
  idealQuestion: string;
  alternatives: string[];
}

const QUESTION_BANK: MockQuestionDrill[] = [
  {
    id: 'q-1',
    difficulty: 'easy',
    category: 'word_order_question',
    statement: 'She has been living in Tokyo for three years.',
    idealQuestion: 'How long has she been living in Tokyo?',
    alternatives: ['how long has she been living in tokyo', 'how long has she been living in tokyo?']
  },
  {
    id: 'q-2',
    difficulty: 'easy',
    category: 'word_order_question',
    statement: 'They went to the museum yesterday.',
    idealQuestion: 'Where did they go yesterday?',
    alternatives: ['where did they go yesterday', 'where did they go yesterday?']
  },
  {
    id: 'q-3',
    difficulty: 'easy',
    category: 'word_order_question',
    statement: 'He likes reading science fiction books.',
    idealQuestion: 'What kind of books does he like reading?',
    alternatives: ['what kind of books does he like to read', 'what kind of books does he like reading?']
  },
  {
    id: 'q-4',
    difficulty: 'easy',
    category: 'auxiliary_verb_missing',
    statement: 'Yes, I have finished my assignment.',
    idealQuestion: 'Have you finished your assignment?',
    alternatives: ['have you finished your assignment', 'have you finished your assignment?']
  },
  {
    id: 'q-5',
    difficulty: 'easy',
    category: 'word_order_question',
    statement: 'The meeting starts at 9:00 AM.',
    idealQuestion: 'What time does the meeting start?',
    alternatives: ['what time does the meeting start', 'what time does the meeting start?']
  },
  {
    id: 'q-6',
    difficulty: 'medium',
    category: 'word_order_question',
    statement: 'She is crying because she lost her keys.',
    idealQuestion: 'Why is she crying?',
    alternatives: ['why is she crying', 'why is she crying?', 'why is she upset']
  },
  {
    id: 'q-7',
    difficulty: 'medium',
    category: 'auxiliary_verb_missing',
    statement: 'I go to the gym three times a week.',
    idealQuestion: 'How often do you go to the gym?',
    alternatives: ['how often do you go to the gym', 'how often do you go to the gym?']
  },
  {
    id: 'q-8',
    difficulty: 'medium',
    category: 'word_order_question',
    statement: 'The new project was delayed by budget constraints.',
    idealQuestion: 'Why was the new project delayed?',
    alternatives: ['why was the new project delayed', 'why was the new project delayed?']
  },
  {
    id: 'q-9',
    difficulty: 'medium',
    category: 'word_order_question',
    statement: 'This report was written by the lead analyst.',
    idealQuestion: 'Who was this report written by?',
    alternatives: ['who wrote this report', 'who was this report written by?']
  },
  {
    id: 'q-10',
    difficulty: 'medium',
    category: 'word_order_question',
    statement: 'We need to submit the draft before Friday.',
    idealQuestion: 'When do we need to submit the draft?',
    alternatives: ['when do we need to submit the draft', 'when do we need to submit the draft?']
  },
  {
    id: 'q-11',
    difficulty: 'hard',
    category: 'word_order_question',
    statement: 'If we reduce our carbon emissions, we can prevent global warming.',
    idealQuestion: 'How can we prevent global warming?',
    alternatives: ['how can we prevent global warming', 'how can we prevent global warming?']
  },
  {
    id: 'q-12',
    difficulty: 'hard',
    category: 'auxiliary_verb_missing',
    statement: 'The research has been funded by a government grant since 2021.',
    idealQuestion: 'How has the research been funded since 2021?',
    alternatives: ['how has the research been funded since 2021', 'how has the research been funded since 2021?']
  },
  {
    id: 'q-13',
    difficulty: 'hard',
    category: 'word_order_question',
    statement: 'No, they would not have approved the plan even if they had more time.',
    idealQuestion: 'Would they have approved the plan if they had more time?',
    alternatives: ['would they have approved the plan if they had more time', 'would they have approved the plan if they had more time?']
  },
  {
    id: 'q-14',
    difficulty: 'hard',
    category: 'word_order_question',
    statement: 'The primary concern is the alignment of autonomous superintelligent entities with human values.',
    idealQuestion: 'What is the primary concern regarding autonomous superintelligent entities?',
    alternatives: ['what is the primary concern', 'what is the primary concern regarding autonomous superintelligent entities?']
  },
  {
    id: 'q-15',
    difficulty: 'hard',
    category: 'word_order_question',
    statement: 'The manager spoke to the new client about the contract modifications.',
    idealQuestion: 'Who did the manager speak to about the contract modifications?',
    alternatives: ['who did the manager speak to about the contract modifications', 'who did the manager speak to about the contract modifications?']
  }
];

function containsVocabWord(sentence: string, word: string): boolean {
  const s = sentence.toLowerCase();
  const w = word.toLowerCase().trim();
  if (s.includes(w)) return true;
  if (w.length > 4) {
    const stem = w.substring(0, w.length - 2);
    if (s.includes(stem)) return true;
  }
  return false;
}

function checkMockSentenceTense(sentence: string, tense: string): { is_correct: boolean; explanation: string; tag?: string } {
  const s = sentence.toLowerCase().trim();
  if (!s) {
    return { is_correct: false, explanation: "Sentence is empty.", tag: "sentence_fragment" };
  }
  
  switch (tense) {
    case 'present_simple':
      if (s.includes('will ') || s.includes('shall ') || s.includes('yesterday') || s.includes('ago') || s.includes('ed ')) {
        return { is_correct: false, explanation: "Detected past or future markers in a present simple sentence.", tag: "tense_inconsistency" };
      }
      return { is_correct: true, explanation: "" };
      
    case 'present_continuous':
      if (!/\b(am|is|are|running|working|living|learning|doing|being|having|mitigating|studying|writing|making|acting|analyzing)\b/.test(s) || !s.includes('ing')) {
        return { is_correct: false, explanation: "Present Continuous requires an auxiliary verb (am/is/are) and a present participle verb ending in '-ing'.", tag: "auxiliary_verb_missing" };
      }
      return { is_correct: true, explanation: "" };
      
    case 'present_perfect':
      if (!/\b(has|have)\b/.test(s)) {
        return { is_correct: false, explanation: "Present Perfect requires 'has' or 'have' followed by a past participle verb.", tag: "auxiliary_verb_missing" };
      }
      return { is_correct: true, explanation: "" };
      
    case 'present_perfect_continuous':
      if (!/\b(has|have)\b/.test(s) || !s.includes('been') || !s.includes('ing')) {
        return { is_correct: false, explanation: "Present Perfect Continuous requires 'has/have been' followed by an '-ing' verb.", tag: "auxiliary_verb_missing" };
      }
      return { is_correct: true, explanation: "" };
      
    case 'past_simple':
      if (s.includes('will ') || s.includes('shall ') || /\b(is|am|are|has|have)\b/.test(s)) {
        if (!s.includes('was') && !s.includes('were') && !s.includes('had')) {
          return { is_correct: false, explanation: "Past Simple should use a past tense verb form without present auxiliaries.", tag: "tense_inconsistency" };
        }
      }
      return { is_correct: true, explanation: "" };
      
    case 'past_continuous':
      if (!/\b(was|were)\b/.test(s) || !s.includes('ing')) {
        return { is_correct: false, explanation: "Past Continuous requires 'was' or 'were' followed by an '-ing' verb.", tag: "auxiliary_verb_missing" };
      }
      return { is_correct: true, explanation: "" };
      
    case 'past_perfect':
      if (!/\bhad\b/.test(s)) {
        return { is_correct: false, explanation: "Past Perfect requires the auxiliary verb 'had' followed by a past participle.", tag: "auxiliary_verb_missing" };
      }
      return { is_correct: true, explanation: "" };
      
    case 'past_perfect_continuous':
      if (!/\bhad\b/.test(s) || !s.includes('been') || !s.includes('ing')) {
        return { is_correct: false, explanation: "Past Perfect Continuous requires 'had been' followed by an '-ing' verb.", tag: "auxiliary_verb_missing" };
      }
      return { is_correct: true, explanation: "" };
      
    case 'future_simple':
      if (!/\b(will|shall)\b/.test(s)) {
        return { is_correct: false, explanation: "Future Simple requires the auxiliary verb 'will' or 'shall'.", tag: "auxiliary_verb_missing" };
      }
      return { is_correct: true, explanation: "" };
      
    case 'future_continuous':
      if (!/\b(will|shall)\b/.test(s) || !/\bbe\b/.test(s) || !s.includes('ing')) {
        return { is_correct: false, explanation: "Future Continuous requires 'will be' followed by an '-ing' verb.", tag: "auxiliary_verb_missing" };
      }
      return { is_correct: true, explanation: "" };
      
    case 'future_perfect':
      if (!/\b(will|shall)\b/.test(s) || !/\bhave\b/.test(s)) {
        return { is_correct: false, explanation: "Future Perfect requires 'will have' followed by a past participle verb.", tag: "auxiliary_verb_missing" };
      }
      return { is_correct: true, explanation: "" };
      
    case 'future_perfect_continuous':
      if (!/\b(will|shall)\b/.test(s) || !/\bhave\b/.test(s) || !s.includes('been') || !s.includes('ing')) {
        return { is_correct: false, explanation: "Future Perfect Continuous requires 'will have been' followed by an '-ing' verb.", tag: "auxiliary_verb_missing" };
      }
      return { is_correct: true, explanation: "" };
      
    default:
      return { is_correct: true, explanation: "" };
  }
}

// ==========================================
// EXPORTED SERVICES FOR NEW DRILLS
// ==========================================

export async function generateVocabSentences(
  apiKey: string,
  difficulty: Difficulty,
  apiMode: 'live' | 'mock'
): Promise<{ id: string; words: string[]; difficulty: Difficulty }> {
  if (apiMode === 'mock' || !apiKey) {
    const list = VOCAB_BANK[difficulty] || VOCAB_BANK.medium;
    const idx1 = Math.floor(Math.random() * list.length);
    let idx2 = Math.floor(Math.random() * list.length);
    while (idx1 === idx2 && list.length > 1) {
      idx2 = Math.floor(Math.random() * list.length);
    }
    const words = [list[idx1], list[idx2]];
    return new Promise((resolve) => {
      setTimeout(() => resolve({
        id: `vocab-${Date.now()}`,
        words,
        difficulty
      }), 800);
    });
  }

  const systemPrompt = `You are an expert ESL curriculum designer. Your task is to generate 2 academic vocabulary words suitable for the requested English proficiency level.
Return ONLY a valid JSON object. Do not include markdown code block markers or extra text.

JSON Output Schema:
{
  "words": ["word1", "word2"]
}`;

  const userPrompt = `Generate 2 unique academic vocabulary words at the ${difficulty.toUpperCase()} level. Make them relevant for academic writing and research.`;
  const rawResult = await callClaudeAPI(apiKey, systemPrompt, userPrompt);
  const parsed = extractJSONFromText(rawResult);
  return {
    id: `vocab-ai-${Date.now()}`,
    words: parsed.words || [],
    difficulty
  };
}

export async function evaluateVocabSentences(
  apiKey: string,
  words: string[],
  tensesWithSentences: { tense: string; sentence: string }[],
  _difficulty: Difficulty,
  apiMode: 'live' | 'mock'
): Promise<ScoringResult> {
  if (apiMode === 'mock' || !apiKey) {
    const feedback: any[] = [];
    let correctCount = 0;
    const mistakesList: any[] = [];

    tensesWithSentences.forEach((item) => {
      const sentence = item.sentence;
      const tense = item.tense;
      
      const hasWord1 = containsVocabWord(sentence, words[0]);
      const hasWord2 = containsVocabWord(sentence, words[1]);
      
      if (!hasWord1 && !hasWord2) {
        const errorMsg = `The sentence does not contain either of the daily vocabulary words ("${words[0]}" or "${words[1]}").`;
        const itemFeedback = {
          sentence,
          tense,
          is_correct: false,
          corrected: `${sentence} (Please incorporate "${words[0]}" or "${words[1]}")`,
          explanation: errorMsg,
          severity: 'moderate' as const,
          mistakes: [{
            type: 'vocabulary' as const,
            error_category: 'word_choice_collocation',
            original: sentence,
            correction: words[0],
            explanation: errorMsg,
            severity: 'moderate' as const
          }]
        };
        feedback.push(itemFeedback);
        mistakesList.push(itemFeedback.mistakes[0]);
      } else {
        const tenseCheck = checkMockSentenceTense(sentence, tense);
        if (!tenseCheck.is_correct) {
          const itemFeedback = {
            sentence,
            tense,
            is_correct: false,
            corrected: sentence,
            explanation: tenseCheck.explanation,
            severity: 'moderate' as const,
            mistakes: [{
              type: 'grammar' as const,
              error_category: tenseCheck.tag || 'tense_inconsistency',
              original: sentence,
              correction: 'Adjust your verb forms to match the requested tense.',
              explanation: tenseCheck.explanation,
              severity: 'moderate' as const
            }]
          };
          feedback.push(itemFeedback);
          mistakesList.push(itemFeedback.mistakes[0]);
        } else {
          correctCount++;
          feedback.push({
            sentence,
            tense,
            is_correct: true,
            mistakes: []
          });
        }
      }
    });

    const overallScore = Math.round((correctCount / 12) * 90);
    return new Promise((resolve) => {
      setTimeout(() => resolve({
        overall_score: overallScore,
        content_score: correctCount >= 10 ? 2 : correctCount >= 6 ? 1 : 0,
        form_score: 1,
        grammar_score: correctCount >= 10 ? 2 : correctCount >= 6 ? 1 : 0,
        vocabulary_score: 2,
        word_count: tensesWithSentences.reduce((acc, c) => acc + c.sentence.split(/\s+/).length, 0),
        mistakes: mistakesList,
        overall_feedback: `You formed ${correctCount} out of 12 sentences correctly using the vocabulary words: ${words.join(', ')}.`,
        vocab_words: words,
        sentences_feedback: feedback
      }), 1200);
    });
  }

  const systemPrompt = `You are an expert PTE Academic English writing assessor. Grade the user's sentence writing exercise.
The user was given 2 vocabulary words: ${words.join(', ')}.
They were required to write 12 sentences—one for each English tense.
For every sentence, check:
1. Does it use at least one of the 2 vocabulary words correctly?
2. Does it correctly employ the specified tense?
3. Is it grammatically correct and coherent?

Assign a structured category tag from this taxonomy for any mistakes:
- subject_verb_agreement
- tense_inconsistency
- missing_article
- incorrect_article
- preposition_error
- run_on_sentence
- comma_splice
- sentence_fragment
- word_order_question
- auxiliary_verb_missing
- passive_voice_formation
- reported_speech_tense
- reported_speech_pronoun
- singular_plural_noun
- misspelling
- spelling_homophone
- parallelism_error
- incorrect_conjunction
- modal_infinitive
- double_negative
- adjective_adverb_confusion
- comparative_superlative
- dangling_modifier
- pronoun_agreement
- count_noncount_noun
- gerund_infinitive
- word_choice_collocation

Return ONLY a valid JSON object. Do not include markdown code block markers or extra text.

JSON Output Schema:
{
  "overall_score": 0-90,
  "overall_feedback": "A summary coaching feedback",
  "sentences_feedback": [
    {
      "sentence": "the original user sentence",
      "tense": "tense_name",
      "is_correct": true/false,
      "corrected": "corrected sentence if incorrect",
      "explanation": "clear grammar explanation of error",
      "severity": "minor/moderate/major",
      "mistakes": [
        { "type": "grammar/vocabulary/spelling", "error_category": "taxonomy_id", "original": "error phrase", "correction": "corrected phrase", "explanation": "detailed explanation", "severity": "minor/moderate/major" }
      ]
    }
  ]
}`;

  const userPrompt = `Vocabulary words: [${words.join(', ')}]
Sentences written by the user:
${tensesWithSentences.map(item => `Tense: ${item.tense}\nSentence: ${item.sentence}`).join('\n\n')}`;

  const rawResult = await callClaudeAPI(apiKey, systemPrompt, userPrompt);
  const parsed = extractJSONFromText(rawResult);
  
  const mistakes: any[] = [];
  parsed.sentences_feedback?.forEach((f: any) => {
    f.mistakes?.forEach((m: any) => {
      mistakes.push(m);
    });
  });

  return {
    overall_score: parsed.overall_score || 0,
    content_score: mistakes.length === 0 ? 2 : mistakes.length < 3 ? 1 : 0,
    form_score: 1,
    grammar_score: mistakes.length === 0 ? 2 : mistakes.length < 3 ? 1 : 0,
    vocabulary_score: 2,
    word_count: tensesWithSentences.reduce((acc, c) => acc + c.sentence.split(/\s+/).length, 0),
    mistakes,
    overall_feedback: parsed.overall_feedback || "",
    vocab_words: words,
    sentences_feedback: parsed.sentences_feedback || []
  };
}

export async function generateTransformationDrills(
  apiKey: string,
  difficulty: Difficulty,
  apiMode: 'live' | 'mock',
  topMistakes: string[] = []
): Promise<any[]> {
  if (apiMode === 'mock' || !apiKey) {
    const pool = TRANSFORMATION_BANK.filter(d => d.difficulty === difficulty);
    const targeted = pool.filter(d => topMistakes.includes(d.category));
    const remaining = pool.filter(d => !topMistakes.includes(d.category));
    const selected = [...targeted, ...remaining].slice(0, 5);
    return new Promise((resolve) => {
      setTimeout(() => resolve(selected.map(d => ({
        id: d.id,
        base: d.base,
        task: d.task,
        ideal: d.ideal,
        category: d.category
      }))), 800);
    });
  }

  const systemPrompt = `You are a curriculum developer for PTE Academic English Exam materials.
Generate 5 sentence transformation drills at the requested difficulty level.
You can target these focus mistake categories if relevant: [${topMistakes.join(', ')}].
Return ONLY a valid JSON object containing an array. Do not include markdown code block markers or extra text.

JSON Output Schema:
{
  "drills": [
    {
      "id": "trans-ai-1",
      "base": "original sentence",
      "task": "Active -> Passive OR Reported speech OR Negative/Question OR Tense change",
      "ideal": "ideal transformation",
      "category": "taxonomy_id"
    }
  ]
}`;

  const userPrompt = `Difficulty: ${difficulty.toUpperCase()}
Focus areas: [${topMistakes.join(', ')}]`;

  const rawResult = await callClaudeAPI(apiKey, systemPrompt, userPrompt);
  const parsed = extractJSONFromText(rawResult);
  return parsed.drills || [];
}

export async function evaluateTransformationDrills(
  apiKey: string,
  drillsWithAnswers: { base: string; task: string; userAnswer: string; ideal: string; category: string }[],
  apiMode: 'live' | 'mock'
): Promise<ScoringResult> {
  if (apiMode === 'mock' || !apiKey) {
    let correctCount = 0;
    const drillResults: any[] = [];
    const mistakesList: any[] = [];

    drillsWithAnswers.forEach((drill) => {
      const match = TRANSFORMATION_BANK.find(t => t.base === drill.base && t.task === drill.task);
      const cleanUser = drill.userAnswer.toLowerCase().trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"").replace(/\s+/g, ' ');
      const cleanIdeal = drill.ideal.toLowerCase().trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"").replace(/\s+/g, ' ');
      
      let isCorrect = cleanUser === cleanIdeal;
      if (!isCorrect && match) {
        isCorrect = match.alternatives.some(alt => {
          const cleanAlt = alt.toLowerCase().trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"").replace(/\s+/g, ' ');
          return cleanUser === cleanAlt;
        });
      }

      const mistakes: any[] = [];
      if (!isCorrect) {
        const item = {
          type: 'grammar' as const,
          error_category: drill.category,
          original: drill.userAnswer || '[empty]',
          correction: drill.ideal,
          explanation: `Transformation failed to preserve meaning or did not apply the correct grammatical rules for: ${drill.task}.`,
          severity: 'moderate' as const
        };
        mistakes.push(item);
        mistakesList.push(item);
      } else {
        correctCount++;
      }

      drillResults.push({
        base: drill.base,
        task: drill.task,
        user_answer: drill.userAnswer,
        ideal_answer: drill.ideal,
        is_correct: isCorrect,
        explanation: isCorrect ? 'Excellent! Meaning was preserved and correct structure was used.' : `Failed transformation drill. The target was: ${drill.task}.`,
        severity: isCorrect ? null : ('moderate' as const),
        mistakes
      });
    });

    const score = Math.round((correctCount / 5) * 90);
    return new Promise((resolve) => {
      setTimeout(() => resolve({
        overall_score: score,
        content_score: correctCount >= 4 ? 2 : correctCount >= 2 ? 1 : 0,
        form_score: 1,
        grammar_score: correctCount >= 4 ? 2 : correctCount >= 2 ? 1 : 0,
        vocabulary_score: 2,
        word_count: drillsWithAnswers.reduce((acc, c) => acc + c.userAnswer.split(/\s+/).length, 0),
        mistakes: mistakesList,
        overall_feedback: `You completed ${correctCount} out of 5 sentence transformations correctly.`,
        drill_results: drillResults
      }), 1000);
    });
  }

  const systemPrompt = `You are an expert PTE Academic English writing assessor. Grade the user's sentence transformation drills.
Evaluate if the user's transformed sentences are:
1. Grammatically correct.
2. Accurately matching the requested transformation task.
3. Preserving the core meaning of the base sentence.

Return ONLY a valid JSON object. Do not include markdown code block markers or extra text.

JSON Output Schema:
{
  "overall_score": 0-90,
  "overall_feedback": "Summary feedback",
  "drill_results": [
    {
      "base": "base sentence",
      "task": "task description",
      "user_answer": "user's entry",
      "ideal_answer": "ideal text",
      "is_correct": true/false,
      "explanation": "detailed coaching tip",
      "mistakes": [
        { "type": "grammar", "error_category": "taxonomy_id", "original": "error part", "correction": "fix", "explanation": "why it's wrong", "severity": "minor/moderate/major" }
      ]
    }
  ]
}`;

  const userPrompt = `Drills and User Answers:
${drillsWithAnswers.map((d, i) => `Drill ${i+1}:\nBase: ${d.base}\nTask: ${d.task}\nIdeal: ${d.ideal}\nCategory: ${d.category}\nUser Answer: ${d.userAnswer}`).join('\n\n')}`;

  const rawResult = await callClaudeAPI(apiKey, systemPrompt, userPrompt);
  const parsed = extractJSONFromText(rawResult);

  const mistakes: any[] = [];
  parsed.drill_results?.forEach((r: any) => {
    r.mistakes?.forEach((m: any) => {
      mistakes.push(m);
    });
  });

  return {
    overall_score: parsed.overall_score || 0,
    content_score: mistakes.length === 0 ? 2 : mistakes.length < 3 ? 1 : 0,
    form_score: 1,
    grammar_score: mistakes.length === 0 ? 2 : mistakes.length < 3 ? 1 : 0,
    vocabulary_score: 2,
    word_count: drillsWithAnswers.reduce((acc, c) => acc + c.userAnswer.split(/\s+/).length, 0),
    mistakes,
    overall_feedback: parsed.overall_feedback || "",
    drill_results: parsed.drill_results || []
  };
}

export async function generateErrorCorrectionDrills(
  apiKey: string,
  difficulty: Difficulty,
  apiMode: 'live' | 'mock',
  topMistakes: string[] = []
): Promise<any[]> {
  if (apiMode === 'mock' || !apiKey) {
    const pool = ERROR_CORRECTION_BANK.filter(d => d.difficulty === difficulty);
    const targeted = pool.filter(d => topMistakes.includes(d.category));
    const remaining = pool.filter(d => !topMistakes.includes(d.category));
    const selected = [...targeted, ...remaining].slice(0, 5);
    return new Promise((resolve) => {
      setTimeout(() => resolve(selected.map(d => ({
        id: d.id,
        wrongSentence: d.wrongSentence,
        wrongPart: d.wrongPart,
        correction: d.correction,
        explanation: d.explanation,
        category: d.category
      }))), 800);
    });
  }

  const systemPrompt = `You are a curriculum developer for PTE Academic English Exam materials.
Generate 5 sentences that each contain exactly ONE realistic grammar mistake.
Specify the category tag from the taxonomy, the incorrect part, the correct part, and a short rule explanation.
Focus areas to target: [${topMistakes.join(', ')}].
Return ONLY a valid JSON object. Do not include markdown code block markers or extra text.

JSON Output Schema:
{
  "drills": [
    {
      "id": "err-ai-1",
      "wrongSentence": "sentence with error",
      "wrongPart": "the incorrect word/phrase",
      "correction": "the correct word/phrase",
      "explanation": "grammar rule explanation",
      "category": "taxonomy_id"
    }
  ]
}`;

  const userPrompt = `Difficulty: ${difficulty.toUpperCase()}
Focus areas: [${topMistakes.join(', ')}]`;

  const rawResult = await callClaudeAPI(apiKey, systemPrompt, userPrompt);
  const parsed = extractJSONFromText(rawResult);
  return parsed.drills || [];
}

export async function evaluateErrorCorrectionDrills(
  apiKey: string,
  drillsWithAnswers: { wrongSentence: string; wrongPart: string; userCorrection: string; userExplanation: string; category: string }[],
  apiMode: 'live' | 'mock'
): Promise<ScoringResult> {
  if (apiMode === 'mock' || !apiKey) {
    let correctCount = 0;
    const drillResults: any[] = [];
    const mistakesList: any[] = [];

    drillsWithAnswers.forEach((drill) => {
      const match = ERROR_CORRECTION_BANK.find(e => e.wrongSentence === drill.wrongSentence);
      
      const cleanUserCorrection = drill.userCorrection.toLowerCase().trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"").replace(/\s+/g, ' ');
      const cleanIdealCorrection = match ? match.correction.toLowerCase().trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"").replace(/\s+/g, ' ') : '';
      
      let isCorrect = cleanUserCorrection === cleanIdealCorrection;
      
      if (!isCorrect && match) {
        const fullCorrectedSentence = match.wrongSentence.replace(match.wrongPart, match.correction);
        const cleanFull = fullCorrectedSentence.toLowerCase().trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"").replace(/\s+/g, ' ');
        isCorrect = cleanUserCorrection === cleanFull;
      }

      const mistakes: any[] = [];
      if (!isCorrect) {
        const item = {
          type: 'grammar' as const,
          error_category: drill.category,
          original: drill.userCorrection || '[empty]',
          correction: match ? match.correction : '',
          explanation: match ? match.explanation : 'Incorrect correction of the flagged error.',
          severity: 'moderate' as const
        };
        mistakes.push(item);
        mistakesList.push(item);
      } else {
        correctCount++;
      }

      drillResults.push({
        base: drill.wrongSentence,
        task: `Correct the mistake: "${drill.wrongPart}"`,
        user_answer: drill.userCorrection,
        ideal_answer: match ? match.wrongSentence.replace(match.wrongPart, match.correction) : '',
        is_correct: isCorrect,
        explanation: match ? match.explanation : 'Grammar correction check.',
        severity: isCorrect ? null : ('moderate' as const),
        mistakes
      });
    });

    const score = Math.round((correctCount / 5) * 90);
    return new Promise((resolve) => {
      setTimeout(() => resolve({
        overall_score: score,
        content_score: correctCount >= 4 ? 2 : correctCount >= 2 ? 1 : 0,
        form_score: 1,
        grammar_score: correctCount >= 4 ? 2 : correctCount >= 2 ? 1 : 0,
        vocabulary_score: 2,
        word_count: drillsWithAnswers.reduce((acc, c) => acc + c.userCorrection.split(/\s+/).length, 0),
        mistakes: mistakesList,
        overall_feedback: `You corrected ${correctCount} out of 5 sentences correctly.`,
        drill_results: drillResults
      }), 1000);
    });
  }

  const systemPrompt = `You are an expert PTE Academic English writing assessor. Grade the user's error correction drills.
The user was given a sentence containing one intentional error. They submitted their correction and explanation.
Evaluate:
1. Did they correctly rewrite/correct the sentence?
2. Is their explanation relevant?

Return ONLY a valid JSON object. Do not include markdown code block markers or extra text.

JSON Output Schema:
{
  "overall_score": 0-90,
  "overall_feedback": "Summary feedback",
  "drill_results": [
    {
      "base": "wrong sentence",
      "task": "Correction task",
      "user_answer": "user's corrected sentence/phrase",
      "ideal_answer": "ideal corrected sentence",
      "is_correct": true/false,
      "explanation": "detailed rule explanation",
      "mistakes": [
        { "type": "grammar", "error_category": "taxonomy_id", "original": "error part", "correction": "fix", "explanation": "why it's wrong", "severity": "minor/moderate/major" }
      ]
    }
  ]
}`;

  const userPrompt = `Drills and User Corrections:
${drillsWithAnswers.map((d, i) => `Drill ${i+1}:\nWrong Sentence: ${d.wrongSentence}\nIncorrect Part: ${d.wrongPart}\nCategory: ${d.category}\nUser Correction: ${d.userCorrection}\nUser Explanation: ${d.userExplanation}`).join('\n\n')}`;

  const rawResult = await callClaudeAPI(apiKey, systemPrompt, userPrompt);
  const parsed = extractJSONFromText(rawResult);

  const mistakes: any[] = [];
  parsed.drill_results?.forEach((r: any) => {
    r.mistakes?.forEach((m: any) => {
      mistakes.push(m);
    });
  });

  return {
    overall_score: parsed.overall_score || 0,
    content_score: mistakes.length === 0 ? 2 : mistakes.length < 3 ? 1 : 0,
    form_score: 1,
    grammar_score: mistakes.length === 0 ? 2 : mistakes.length < 3 ? 1 : 0,
    vocabulary_score: 2,
    word_count: drillsWithAnswers.reduce((acc, c) => acc + c.userCorrection.split(/\s+/).length, 0),
    mistakes,
    overall_feedback: parsed.overall_feedback || "",
    drill_results: parsed.drill_results || []
  };
}

export async function generateQuestionDrills(
  apiKey: string,
  difficulty: Difficulty,
  apiMode: 'live' | 'mock',
  topMistakes: string[] = []
): Promise<any[]> {
  if (apiMode === 'mock' || !apiKey) {
    const pool = QUESTION_BANK.filter(d => d.difficulty === difficulty);
    const targeted = pool.filter(d => topMistakes.includes(d.category));
    const remaining = pool.filter(d => !topMistakes.includes(d.category));
    const count = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 6 : 7;
    const selected = [...targeted, ...remaining].slice(0, count);
    return new Promise((resolve) => {
      setTimeout(() => resolve(selected.map(d => ({
        id: d.id,
        statement: d.statement,
        idealQuestion: d.idealQuestion,
        category: d.category
      }))), 800);
    });
  }

  const systemPrompt = `You are a curriculum developer for PTE Academic English Exam materials.
Generate a list of 5 to 8 answer statements. The user will have to write the questions that produce these answers.
Ensure you mix tenses and question types (Wh- questions, Yes/No questions, tag questions).
Target these focus mistake categories: [${topMistakes.join(', ')}].
Return ONLY a valid JSON object. Do not include markdown code block markers or extra text.

JSON Output Schema:
{
  "drills": [
    {
      "id": "q-ai-1",
      "statement": "answer statement, e.g. She lives in Tokyo.",
      "idealQuestion": "ideal question, e.g. Where does she live?",
      "category": "taxonomy_id"
    }
  ]
}`;

  const userPrompt = `Difficulty: ${difficulty.toUpperCase()}
Focus areas: [${topMistakes.join(', ')}]`;

  const rawResult = await callClaudeAPI(apiKey, systemPrompt, userPrompt);
  const parsed = extractJSONFromText(rawResult);
  return parsed.drills || [];
}

export async function evaluateQuestionDrills(
  apiKey: string,
  drillsWithAnswers: { statement: string; userAnswer: string; idealQuestion: string; category: string }[],
  apiMode: 'live' | 'mock'
): Promise<ScoringResult> {
  if (apiMode === 'mock' || !apiKey) {
    let correctCount = 0;
    const drillResults: any[] = [];
    const mistakesList: any[] = [];

    drillsWithAnswers.forEach((drill) => {
      const match = QUESTION_BANK.find(q => q.statement === drill.statement);
      const cleanUser = drill.userAnswer.toLowerCase().trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"").replace(/\s+/g, ' ');
      const cleanIdeal = drill.idealQuestion.toLowerCase().trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"").replace(/\s+/g, ' ');
      
      let isCorrect = cleanUser === cleanIdeal;
      if (!isCorrect && match) {
        isCorrect = match.alternatives.some(alt => {
          const cleanAlt = alt.toLowerCase().trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"").replace(/\s+/g, ' ');
          return cleanUser === cleanAlt;
        });
      }

      const mistakes: any[] = [];
      if (!isCorrect) {
        const item = {
          type: 'grammar' as const,
          error_category: drill.category,
          original: drill.userAnswer || '[empty]',
          correction: drill.idealQuestion,
          explanation: `Question does not logically match the statement or contains grammatical errors in auxiliary verb usage or word order.`,
          severity: 'moderate' as const
        };
        mistakes.push(item);
        mistakesList.push(item);
      } else {
        correctCount++;
      }

      drillResults.push({
        base: drill.statement,
        task: 'Formulate question producing this answer statement',
        user_answer: drill.userAnswer,
        ideal_answer: drill.idealQuestion,
        is_correct: isCorrect,
        explanation: isCorrect ? 'Correct question structure and matching meaning.' : 'Mismatch in syntax or meaning.',
        severity: isCorrect ? null : ('moderate' as const),
        mistakes
      });
    });

    const score = Math.round((correctCount / drillsWithAnswers.length) * 90);
    return new Promise((resolve) => {
      setTimeout(() => resolve({
        overall_score: score,
        content_score: correctCount >= (drillsWithAnswers.length - 1) ? 2 : correctCount >= Math.floor(drillsWithAnswers.length / 2) ? 1 : 0,
        form_score: 1,
        grammar_score: correctCount >= (drillsWithAnswers.length - 1) ? 2 : correctCount >= Math.floor(drillsWithAnswers.length / 2) ? 1 : 0,
        vocabulary_score: 2,
        word_count: drillsWithAnswers.reduce((acc, c) => acc + c.userAnswer.split(/\s+/).length, 0),
        mistakes: mistakesList,
        overall_feedback: `You formed ${correctCount} out of ${drillsWithAnswers.length} questions correctly.`,
        drill_results: drillResults
      }), 1000);
    });
  }

  const systemPrompt = `You are an expert PTE Academic English writing assessor. Grade the user's question formation drills.
For each statement and user's question, evaluate:
1. Is the question grammatically correct (correct auxiliary verb, word order, question word)?
2. Does the question logically produce the given statement as an answer?

Return ONLY a valid JSON object. Do not include markdown code block markers or extra text.

JSON Output Schema:
{
  "overall_score": 0-90,
  "overall_feedback": "Summary feedback",
  "drill_results": [
    {
      "base": "answer statement",
      "task": "Question formation",
      "user_answer": "user question",
      "ideal_answer": "ideal question",
      "is_correct": true/false,
      "explanation": "detailed syntax coaching",
      "mistakes": [
        { "type": "grammar", "error_category": "taxonomy_id", "original": "error phrase", "correction": "fix", "explanation": "why it's wrong", "severity": "minor/moderate/major" }
      ]
    }
  ]
}`;

  const userPrompt = `Drills and User Questions:
${drillsWithAnswers.map((d, i) => `Drill ${i+1}:\nStatement: ${d.statement}\nIdeal Question: ${d.idealQuestion}\nCategory: ${d.category}\nUser Question: ${d.userAnswer}`).join('\n\n')}`;

  const rawResult = await callClaudeAPI(apiKey, systemPrompt, userPrompt);
  const parsed = extractJSONFromText(rawResult);

  const mistakes: any[] = [];
  parsed.drill_results?.forEach((r: any) => {
    r.mistakes?.forEach((m: any) => {
      mistakes.push(m);
    });
  });

  return {
    overall_score: parsed.overall_score || 0,
    content_score: mistakes.length === 0 ? 2 : mistakes.length < 3 ? 1 : 0,
    form_score: 1,
    grammar_score: mistakes.length === 0 ? 2 : mistakes.length < 3 ? 1 : 0,
    vocabulary_score: 2,
    word_count: drillsWithAnswers.reduce((acc, c) => acc + c.userAnswer.split(/\s+/).length, 0),
    mistakes,
    overall_feedback: parsed.overall_feedback || "",
    drill_results: parsed.drill_results || []
  };
}

