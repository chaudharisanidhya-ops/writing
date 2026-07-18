export interface TaxonomyItem {
  id: string;
  title: string;
  category: 'Grammar' | 'Vocabulary' | 'Punctuation' | 'Sentence Structure' | 'Spelling' | 'Form';
  explanation: string;
  severity: 'minor' | 'moderate' | 'major';
  tip: string;
}

export const errorTaxonomy: Record<string, TaxonomyItem> = {
  subject_verb_agreement: {
    id: 'subject_verb_agreement',
    title: 'Subject-Verb Agreement',
    category: 'Grammar',
    explanation: 'Singular subjects require singular verbs, and plural subjects require plural verbs.',
    severity: 'major',
    tip: 'Identify the true subject of the clause, especially when separated by parenthetical phrases (e.g. "one of the reasons is" rather than "are").'
  },
  tense_inconsistency: {
    id: 'tense_inconsistency',
    title: 'Verb Tense Inconsistency',
    category: 'Grammar',
    explanation: 'Shifting verb tenses unnecessarily within a sentence or paragraph disrupts the chronological flow.',
    severity: 'moderate',
    tip: 'Ensure that all verbs referring to the same time period match in tense (e.g. keep general facts in the present tense).'
  },
  missing_article: {
    id: 'missing_article',
    title: 'Missing Article',
    category: 'Grammar',
    explanation: 'Singular countable nouns require an article (a, an, the) or another determiner.',
    severity: 'minor',
    tip: 'Check singular nouns like "development" or "technology" when they refer to a specific instances; they may need "a" or "the".'
  },
  incorrect_article: {
    id: 'incorrect_article',
    title: 'Incorrect Article',
    category: 'Grammar',
    explanation: 'Using the incorrect article (e.g., using "an" instead of "a" before a consonant sound, or confusing "the" with "a").',
    severity: 'minor',
    tip: 'Use "a" before consonant sounds (even if the letter is a vowel, like "a university") and "an" before vowel sounds.'
  },
  preposition_error: {
    id: 'preposition_error',
    title: 'Incorrect Preposition',
    category: 'Grammar',
    explanation: 'Misusing prepositions in collocations, verbs, or adjectives (e.g., "depend of" instead of "depend on").',
    severity: 'moderate',
    tip: 'Memorize fixed preposition combinations, such as "responsible for", "participate in", and "impact on".'
  },
  run_on_sentence: {
    id: 'run_on_sentence',
    title: 'Run-on Sentence',
    category: 'Sentence Structure',
    explanation: 'Two or more independent clauses are joined without appropriate punctuation or coordinating conjunctions.',
    severity: 'major',
    tip: 'Break long sentences into separate thoughts, or connect them with a semicolon or sub-conjunction.'
  },
  comma_splice: {
    id: 'comma_splice',
    title: 'Comma Splice',
    category: 'Sentence Structure',
    explanation: 'Joining two independent clauses with only a comma, without a coordinating conjunction.',
    severity: 'major',
    tip: 'Fix comma splices by changing the comma to a period, a semicolon, or by adding a coordinating conjunction (like "and" or "but").'
  },
  sentence_fragment: {
    id: 'sentence_fragment',
    title: 'Sentence Fragment',
    category: 'Sentence Structure',
    explanation: 'An incomplete sentence that lacks a subject, a main verb, or is a dependent clause standing alone.',
    severity: 'major',
    tip: 'Make sure every sentence has a subject and a finite verb, and can stand alone as a complete thought.'
  },
  word_order_question: {
    id: 'word_order_question',
    title: 'Incorrect Question Word Order',
    category: 'Sentence Structure',
    explanation: 'Incorrect syntax in question formation, e.g. placing the auxiliary verb after the subject instead of before.',
    severity: 'major',
    tip: 'Ensure the verb or auxiliary verb precedes the subject in questions (e.g., "Why did she go?" instead of "Why she did go?").'
  },
  auxiliary_verb_missing: {
    id: 'auxiliary_verb_missing',
    title: 'Missing Auxiliary Verb',
    category: 'Grammar',
    explanation: 'Omitting helper verbs needed for progressive, perfect, passive, or question tenses.',
    severity: 'moderate',
    tip: 'Review tense structures like the present perfect ("has been living") or passive voice ("was created") to ensure auxiliary verbs are included.'
  },
  passive_voice_formation: {
    id: 'passive_voice_formation',
    title: 'Incorrect Passive Formation',
    category: 'Grammar',
    explanation: 'Forming passive voice without the auxiliary "be" or using the wrong participle form.',
    severity: 'major',
    tip: 'Passive sentences require a form of the verb "be" followed by the past participle of the main verb (e.g., "was written").'
  },
  reported_speech_tense: {
    id: 'reported_speech_tense',
    title: 'Reported Speech Tense Shift',
    category: 'Grammar',
    explanation: 'Failing to backshift the tense of the verb when changing direct speech to indirect speech.',
    severity: 'moderate',
    tip: 'When the reporting verb is in the past (e.g., "said"), backshift tenses: present simple becomes past simple, etc.'
  },
  reported_speech_pronoun: {
    id: 'reported_speech_pronoun',
    title: 'Reported Speech Pronoun/Time Shift',
    category: 'Grammar',
    explanation: 'Failing to adjust pronouns or time/place words (like "here" to "there") to match indirect speech context.',
    severity: 'moderate',
    tip: 'Check that pronouns and time expressions fit the perspective of the reporter, not the original speaker.'
  },
  singular_plural_noun: {
    id: 'singular_plural_noun',
    title: 'Singular/Plural Noun Confusion',
    category: 'Grammar',
    explanation: 'Using a plural noun instead of singular or vice-versa, or misusing count vs non-count nouns.',
    severity: 'minor',
    tip: 'Be careful with pluralizing nouns that are already collective, or confusing singular determiners with plural nouns.'
  },
  misspelling: {
    id: 'misspelling',
    title: 'General Misspelling',
    category: 'Spelling',
    explanation: 'Spelling words incorrectly, which affects presentation and vocabulary scores in PTE Academic.',
    severity: 'minor',
    tip: 'Double check commonly misspelled academic words like "government", "environment", "necessary", and "definitely".'
  },
  spelling_homophone: {
    id: 'spelling_homophone',
    title: 'Homophone Confusion',
    category: 'Spelling',
    explanation: 'Confusing words that sound alike but have different spellings and meanings (e.g. affect/effect, their/there/they\'re).',
    severity: 'moderate',
    tip: 'Remember that "affect" is usually a verb (to influence) and "effect" is usually a noun (the result).'
  },
  parallelism_error: {
    id: 'parallelism_error',
    title: 'Non-parallel List Structure',
    category: 'Sentence Structure',
    explanation: 'Items in a series or coordinate construction do not share the same grammatical form.',
    severity: 'moderate',
    tip: 'Ensure all items in a list match grammatically (e.g. all gerunds: "reading, writing, and speaking").'
  },
  incorrect_conjunction: {
    id: 'incorrect_conjunction',
    title: 'Incorrect Conjunction',
    category: 'Grammar',
    explanation: 'Using the wrong coordinating or subordinating conjunction to connect clauses, distorting the logical relation.',
    severity: 'moderate',
    tip: 'Ensure conjunctions reflect the correct relationship: "although" for contrast, "because" for cause, "therefore" for consequence.'
  },
  modal_infinitive: {
    id: 'modal_infinitive',
    title: 'Modal Verb Infinitive Error',
    category: 'Grammar',
    explanation: 'Placing the preposition "to" between a modal verb (can, should, must, will) and the main verb.',
    severity: 'moderate',
    tip: 'Modal verbs must always be followed by the bare infinitive of the verb without "to" (e.g. "must go", not "must to go").'
  },
  double_negative: {
    id: 'double_negative',
    title: 'Double Negation',
    category: 'Grammar',
    explanation: 'Using two negative words in the same clause, which cancels the negation or makes the meaning confusing.',
    severity: 'major',
    tip: 'Avoid combining negative adverbs like "hardly" or "scarcely" with negative verbs like "don\'t" or "can\'t".'
  },
  adjective_adverb_confusion: {
    id: 'adjective_adverb_confusion',
    title: 'Adjective/Adverb Confusion',
    category: 'Grammar',
    explanation: 'Using an adjective when an adverb is required to modify a verb, adjective, or another adverb (or vice versa).',
    severity: 'moderate',
    tip: 'Use adverbs (ending in -ly) to describe actions or modify adjectives (e.g. "extremely popular", "work quickly").'
  },
  comparative_superlative: {
    id: 'comparative_superlative',
    title: 'Incorrect Comparative/Superlative',
    category: 'Grammar',
    explanation: 'Forming comparatives or superlatives incorrectly (e.g. "more better", "most tallest", or using comparative for three+ items).',
    severity: 'minor',
    tip: 'Use "-er" or "more" for comparatives (two items) and "-est" or "most" for superlatives (three or more items). Do not double them.'
  },
  dangling_modifier: {
    id: 'dangling_modifier',
    title: 'Dangling/Misplaced Modifier',
    category: 'Sentence Structure',
    explanation: 'A descriptive phrase or clause is placed far from the noun it modifies, causing confusion or ambiguity.',
    severity: 'moderate',
    tip: 'Place the modifying phrase immediately adjacent to the noun it describes (e.g. "Walking home, I saw..." instead of "Walking home, the tree saw...").'
  },
  pronoun_agreement: {
    id: 'pronoun_agreement',
    title: 'Pronoun-Antecedent Agreement',
    category: 'Grammar',
    explanation: 'Using a pronoun that does not agree in number or gender with the noun it replaces.',
    severity: 'minor',
    tip: 'Check that pronouns agree with their antecedents (e.g., collective nouns like "group" are singular and take "its" rather than "their").'
  },
  count_noncount_noun: {
    id: 'count_noncount_noun',
    title: 'Countable/Uncountable Noun Error',
    category: 'Grammar',
    explanation: 'Confusing countable and uncountable nouns, such as using "many" with uncountable nouns or pluralizing them (e.g. "informations").',
    severity: 'moderate',
    tip: 'Uncountable nouns like "information", "research", and "advice" cannot be pluralized and take "much" or "less", not "many" or "fewer".'
  },
  gerund_infinitive: {
    id: 'gerund_infinitive',
    title: 'Gerund/Infinitive Confusion',
    category: 'Grammar',
    explanation: 'Using an infinitive after a verb that requires a gerund, or vice versa (e.g. "suggested to go" instead of "suggested going").',
    severity: 'moderate',
    tip: 'Certain verbs like "enjoy", "avoid", and "suggest" must be followed by gerunds (-ing), while others like "decide" take infinitives ("to ...").'
  },
  word_choice_collocation: {
    id: 'word_choice_collocation',
    title: 'Incorrect Word Choice/Collocation',
    category: 'Vocabulary',
    explanation: 'Choosing a word that is semantically inappropriate or does not make natural collocations with other words in the sentence.',
    severity: 'moderate',
    tip: 'Pay attention to how verbs and nouns combine. For example, we "make an error" rather than "do an error".'
  }
};
