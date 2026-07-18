import type { Lesson } from '../types';

export const lessonsData: Lesson[] = [
  {
    id: 'subject-verb-agreement',
    title: 'Subject-Verb Agreement',
    description: 'Ensure singular subjects take singular verbs and plural subjects take plural verbs.',
    explanation: 'Subject-verb agreement is a fundamental rule in English grammar. A singular subject (he, she, it, the student) requires a singular verb (is, has, writes), while a plural subject (they, we, the students) requires a plural verb (are, have, write). Pitfalls in PTE writing often occur when phrases come between the subject and the verb (e.g., "The quality of these products is..." - "quality" is the subject, not "products").',
    examples: [
      {
        wrong: 'The percentage of international students in universities are increasing.',
        correct: 'The percentage of international students in universities is increasing.',
        note: 'The subject is "percentage" (singular), not "students" or "universities".'
      },
      {
        wrong: 'Every student and teacher in the school want to improve facilities.',
        correct: 'Every student and teacher in the school wants to improve facilities.',
        note: 'Subjects preceded by "every" or "each" are grammatically singular.'
      },
      {
        wrong: 'Working from home, in addition to flexible hours, allow employees to be productive.',
        correct: 'Working from home, in addition to flexible hours, allows employees to be productive.',
        note: 'Parenthetical expressions like "in addition to" or "as well as" do not change the number of the singular subject ("working from home").'
      }
    ],
    questions: [
      {
        question: 'Identify the correct sentence:',
        options: [
          'The group of scientists have published their groundbreaking research.',
          'The group of scientists has published its groundbreaking research.',
          'The group of scientists have published its groundbreaking research.',
          'The group of scientists has published their groundbreaking research.'
        ],
        correctIndex: 1,
        explanation: 'Collective nouns like "group" are treated as singular. Therefore, it requires the singular verb "has" and the singular pronoun "its".'
      },
      {
        question: 'Choose the option that correctly completes the sentence:\n"Neither the manager nor the employees ________ pleased with the new policy."',
        options: ['is', 'are', 'was', 'has'],
        correctIndex: 1,
        explanation: 'When subjects are joined by "neither... nor", the verb agrees with the closer subject. "Employees" is plural, so "are" is correct.'
      },
      {
        question: 'Identify the error: "A variety of technological solutions is available to mitigate climate change."',
        options: [
          'No error.',
          '"is" should be replaced by "are".',
          '"variety" should be "varieties".',
          '"mitigate" should be "mitigating".'
        ],
        correctIndex: 1,
        explanation: 'The phrase "a variety of" is a plural determiner and takes a plural verb ("are"), whereas "the variety of" takes a singular verb.'
      },
      {
        question: 'Choose the correct verb form:\n"Analyzing dense academic texts ________ deep cognitive focus."',
        options: ['require', 'requires', 'requiring', 'are requiring'],
        correctIndex: 1,
        explanation: 'Gerund phrases (e.g. "Analyzing...") acting as subjects are grammatically singular, requiring the singular verb "requires".'
      },
      {
        question: 'Complete the sentence:\n"The quality of the public services ________ declined in recent years."',
        options: ['have', 'has', 'having', 'are'],
        correctIndex: 1,
        explanation: 'The subject is "quality" (singular), so it requires the singular verb "has".'
      }
    ]
  },
  {
    id: 'sentence-structure',
    title: 'Sentence Structure',
    description: 'Avoid run-ons and sentence fragments. Write clear complex/compound sentences.',
    explanation: 'A sentence fragment is an incomplete thought lacking a subject or a verb. A run-on sentence occurs when two independent clauses are joined without appropriate punctuation or coordinating conjunctions. To achieve high scores in PTE writing, combine ideas using subordinating conjunctions (although, because, whereas) and relative clauses (who, which, that) to create complex, elegant sentences.',
    examples: [
      {
        wrong: 'Although online learning is highly flexible. Many students feel isolated.',
        correct: 'Although online learning is highly flexible, many students feel isolated.',
        note: '"Although online learning is highly flexible" is a dependent clause and cannot stand alone as a sentence.'
      },
      {
        wrong: 'Governments should invest in public transit, this will reduce inner-city traffic congestion.',
        correct: 'Governments should invest in public transit; this will reduce inner-city traffic congestion. (Or: ...public transit, which will reduce...)',
        note: 'Joining two independent clauses with just a comma is a "comma splice" error. Use a semicolon, coordinate conjunction, or relative clause instead.'
      },
      {
        wrong: 'Technology is advancing rapidly, it creates new job sectors while automating manual jobs.',
        correct: 'Technology is advancing rapidly, creating new job sectors while automating manual jobs.',
        note: 'Using a participle clause ("creating...") makes the sentence flow better and avoids run-on issues.'
      }
    ],
    questions: [
      {
        question: 'Which of the following is a grammatically complete complex sentence?',
        options: [
          'Since university fees are rising quickly. Many students choose vocational tracks.',
          'Since university fees are rising quickly, making many students choose vocational tracks.',
          'Since university fees are rising quickly, many students choose vocational tracks.',
          'University fees are rising quickly, many students choose vocational tracks.'
        ],
        correctIndex: 2,
        explanation: 'Option 3 correctly combines the dependent clause ("Since...") and the independent clause with a comma.'
      },
      {
        question: 'Identify the error in: "The research conducted by the professor, which proved that sleep affects memory."',
        options: [
          'It is a sentence fragment because it lacks a main verb.',
          'It is a run-on sentence.',
          'It has a comma splice.',
          'It is grammatically correct.'
        ],
        correctIndex: 0,
        explanation: 'The clause starting with "which" is relative, meaning the sentence contains no independent main clause or main verb. It is a fragment.'
      },
      {
        question: 'Choose the best way to combine: "The project was delayed. The funding was reduced."',
        options: [
          'The project was delayed, the funding was reduced.',
          'The project was delayed because the funding was reduced.',
          'The project was delayed, although the funding was reduced.',
          'Because the project was delayed, so the funding was reduced.'
        ],
        correctIndex: 1,
        explanation: 'Option 2 uses the subordinating conjunction "because" to create a clear cause-and-effect complex sentence.'
      },
      {
        question: 'Correct this comma splice: "Social media connects people, it can also lead to mental fatigue."',
        options: [
          'Social media connects people it can also lead to mental fatigue.',
          'Social media connects people, although it can also lead to mental fatigue.',
          'Social media connects people. But, can also lead to mental fatigue.',
          'Social media connects people, which it can also lead to mental fatigue.'
        ],
        correctIndex: 1,
        explanation: 'Using the concession conjunction "although" turns the first clause into a dependent one, fixing the comma splice.'
      },
      {
        question: 'Identify the relative clause error: "The country, who has the highest literacy rate, invested early in schooling."',
        options: [
          'No error.',
          '"who" should be "which".',
          '"has" should be "have".',
          '"invested" should be "invests".'
        ],
        correctIndex: 1,
        explanation: 'Countries are inanimate entities and should be referred to with the relative pronoun "which" rather than "who" (used for people).'
      }
    ]
  },
  {
    id: 'verb-tense-consistency',
    title: 'Verb Tense Consistency',
    description: 'Maintain a logical timeline and avoid unnecessary shifting of tenses.',
    explanation: 'Writers often shift tenses without realizing it, which disrupts the timeline of the writing. In academic writing, stay in the present tense when explaining theories, permanent facts, or analyzing data (e.g., "The study proves..."). Shift to the past tense only when describing specific historical actions, past studies, or research conducted in a specific timeframe (e.g., "In 2012, researchers discovered...").',
    examples: [
      {
        wrong: 'In the nineteenth century, factories emerge and change the way goods are produced.',
        correct: 'In the nineteenth century, factories emerged and changed the way goods were produced.',
        note: 'Since the time context is historical ("nineteenth century"), the verbs must consistently be in the simple past.'
      },
      {
        wrong: 'Psychologists believe that choices cause anxiety because they will overload the brain.',
        correct: 'Psychologists believe that choices cause anxiety because they overload the brain.',
        note: 'This is a general psychological fact. Keep all verbs in the simple present tense.'
      },
      {
        wrong: 'When companies hire remote workers, they reduced overhead costs significantly.',
        correct: 'When companies hire remote workers, they reduce overhead costs significantly.',
        note: 'Avoid switching from present tense ("hire") to past tense ("reduced") when describing a general recurring scenario.'
      }
    ],
    questions: [
      {
        question: 'Choose the correct sequence of verbs:\n"In 1977, explorers ________ hydrothermal vents, which ________ ecosystems that did not rely on sunlight."',
        options: [
          'discover / support',
          'discovered / supported',
          'discovered / support',
          'discover / supported'
        ],
        correctIndex: 1,
        explanation: 'Both actions took place in the past (1977), requiring consistent simple past tense verbs ("discovered", "supported").'
      },
      {
        question: 'Choose the option that maintains tense consistency:\n"If governments ban plastic bags, businesses ________ alternative materials."',
        options: ['use', 'will use', 'used', 'would use'],
        correctIndex: 1,
        explanation: 'This is a first conditional structure expressing a likely future outcome. Use: Present Simple ("ban") + Future Simple ("will use").'
      },
      {
        question: 'Identify the error in: "The survey reveals that most citizens preferred public transport over private vehicles."',
        options: [
          'No error.',
          '"reveals" should be "revealed".',
          '"preferred" should be "prefer" (expressing general consumer preference).',
          '"transport" should be "transports".'
        ],
        correctIndex: 2,
        explanation: 'Consumer habits and general facts are expressed in the present tense. "preferred" should be "prefer" to maintain consistency with "reveals".'
      },
      {
        question: 'Complete the sentence:\n"Since the launch of the program in 2020, literacy rates ________ by ten percent."',
        options: ['increased', 'have increased', 'are increasing', 'had increased'],
        correctIndex: 1,
        explanation: '"Since..." indicates an action that started in the past and continues to the present, which requires the Present Perfect tense ("have increased").'
      },
      {
        question: 'Identify the tense inconsistency: "As technology evolves, it created new fields of work."',
        options: [
          'No error.',
          '"evolves" should be "evolved".',
          '"created" should be "creates".',
          '"created" should be "create".'
        ],
        correctIndex: 2,
        explanation: '"As technology evolves" is in the present. To maintain consistency, the consequence "it creates" must also be in the present.'
      }
    ]
  },
  {
    id: 'articles',
    title: 'Articles (A/An/The)',
    description: 'Master the rules of indefinite (a/an) and definite (the) articles in academic contexts.',
    explanation: 'Use the indefinite article "a" or "an" for singular count nouns that are non-specific or introduced for the first time. Use the definite article "the" when the noun is specific, has already been mentioned, or is unique (e.g., "the atmosphere", "the internet"). Do not use articles with plural or uncountable nouns when making general statements (e.g., "Education is key" rather than "The education is key").',
    examples: [
      {
        wrong: 'The technology plays a crucial role in the modern communication.',
        correct: 'Technology plays a crucial role in modern communication.',
        note: 'Do not use "the" for abstract nouns ("technology", "communication") when discussing them in a general sense.'
      },
      {
        wrong: 'We need to find an unique solution to the environmental crisis.',
        correct: 'We need to find a unique solution to the environmental crisis.',
        note: 'Although "unique" starts with a vowel letter, it starts with a consonant sound ("yoo-neek"), so we use "a".'
      },
      {
        wrong: 'E-learning has changed the way the students interact with teachers.',
        correct: 'E-learning has changed the way students interact with teachers.',
        note: 'Do not use "the" before "students" here because we are referring to students in general, not a specific group.'
      }
    ],
    questions: [
      {
        question: 'Identify the sentence with correct article usage:',
        options: [
          'Internet has revolutionized the global trade.',
          'An internet has revolutionized a global trade.',
          'The internet has revolutionized global trade.',
          'The internet has revolutionized the global trade.'
        ],
        correctIndex: 2,
        explanation: 'We use "The internet" (unique noun) and "global trade" (abstract/uncountable, no article when discussing generally).'
      },
      {
        question: 'Choose the correct articles:\n"I read ________ interesting article about ________ impact of microplastics on soil."',
        options: ['a / the', 'an / an', 'an / the', 'the / a'],
        correctIndex: 2,
        explanation: '"Interesting" starts with a vowel sound, requiring "an". "Impact" is followed by a clarifying prepositional phrase ("of microplastics"), making it specific, requiring "the".'
      },
      {
        question: 'Identify the error: "A major benefit of a remote work is the reduction in commuting times."',
        options: [
          'No error.',
          '"A major benefit" should be "The major benefit".',
          '"a remote work" should be "remote work" (uncountable noun).',
          '"commuting times" should be "the commuting times".'
        ],
        correctIndex: 2,
        explanation: '"Work" is uncountable and used in a general sense here, so it should not be preceded by the indefinite article "a".'
      },
      {
        question: 'Complete the sentence:\n"________ education is widely considered ________ essential human right."',
        options: ['The / an', 'No article / an', 'An / an', 'No article / the'],
        correctIndex: 1,
        explanation: 'No article before "education" (general uncountable noun). "An" goes before "essential" because it begins with a vowel sound.'
      },
      {
        question: 'Which of the following is correct?',
        options: [
          'An university education offers many advantages.',
          'A university education offers many advantages.',
          'The university education offers the many advantages.',
          'University education offers the advantages.'
        ],
        correctIndex: 1,
        explanation: '"University" begins with a consonant sound ("yoo-ni-ver-sity"), so it takes the indefinite article "a".'
      }
    ]
  },
  {
    id: 'prepositions',
    title: 'Prepositions (Fixed Combinations)',
    description: 'Use the correct prepositions that pair with specific verbs, nouns, and adjectives.',
    explanation: 'English verbs, nouns, and adjectives often require specific, fixed prepositions (collocations). Misusing these is a frequent error in essays and summaries. For example, we say "depend on" (not "depend of"), "responsible for" (not "responsible of"), and "impact on" (not "impact to"). Memorizing these combinations is key for PTE grammar points.',
    examples: [
      {
        wrong: 'The success of the program depends of the cooperation of students.',
        correct: 'The success of the program depends on the cooperation of students.',
        note: 'The verb "depend" always collocates with the preposition "on".'
      },
      {
        wrong: 'Online learning offers several advantages in traditional classrooms.',
        correct: 'Online learning offers several advantages over traditional classrooms.',
        note: 'When comparing, we discuss "advantages over" something else.'
      },
      {
        wrong: 'Governments must focus in reducing carbon emissions.',
        correct: 'Governments must focus on reducing carbon emissions.',
        note: 'The verb "focus" must be followed by "on" when referring to an objective.'
      }
    ],
    questions: [
      {
        question: 'Complete the sentence:\n"The committee is responsible ________ implementing the new safety measures."',
        options: ['of', 'to', 'for', 'about'],
        correctIndex: 2,
        explanation: 'The adjective "responsible" takes the fixed preposition "for".'
      },
      {
        question: 'Choose the correct preposition:\n"There has been a sharp decline ________ the number of physical bookstores."',
        options: ['on', 'in', 'of', 'at'],
        correctIndex: 1,
        explanation: 'We say "decline in" or "increase in" to describe trends in a quantity.'
      },
      {
        question: 'Identify the error: "This study provides a deep insight to the psychological effects of choice overload."',
        options: [
          '"provides" should be "provide".',
          '"insight to" should be "insight into".',
          '"effects of" should be "effects to".',
          'No error.'
        ],
        correctIndex: 1,
        explanation: 'The noun "insight" collocates with the preposition "into".'
      },
      {
        question: 'Complete the sentence:\n"Many workers are capable ________ adapting to remote software tools quickly."',
        options: ['to', 'for', 'of', 'in'],
        correctIndex: 2,
        explanation: 'The adjective "capable" is followed by the preposition "of" + gerund.'
      },
      {
        question: 'Choose the correct option:\n"The report focused ________ the correlation between stress and productivity."',
        options: ['on', 'at', 'in', 'about'],
        correctIndex: 0,
        explanation: 'The verb "focus" always takes the preposition "on".'
      }
    ]
  },
  {
    id: 'parallel-structure',
    title: 'Parallel Structure',
    description: 'Ensure items in a list or comparison share the same grammatical form.',
    explanation: 'Parallel structure (or parallelism) means using the same pattern of words to show that two or more ideas have the same level of importance. This applies to lists joined by conjunctions (and, or) and comparisons. If you start a list with gerunds (-ing verbs), all items must be gerunds; if you start with infinitives ("to" verbs), all items must be infinitives.',
    examples: [
      {
        wrong: 'E-learning involves downloading lectures, completing quizzes, and to read articles.',
        correct: 'E-learning involves downloading lectures, completing quizzes, and reading articles.',
        note: 'All items in the list must end in "-ing" (gerunds) to maintain parallel structure.'
      },
      {
        wrong: 'The remote work option is flexible, cheap, and increases productivity.',
        correct: 'The remote work option is flexible, cheap, and productive. (Or: ...saves money, and increases productivity.)',
        note: 'Avoid mixing adjectives ("flexible", "cheap") with a verb clause ("increases productivity") in a single description.'
      },
      {
        wrong: 'It is better to educate children in schools than homeschooling them.',
        correct: 'It is better to educate children in schools than to homeschool them.',
        note: 'Keep structures balanced: infinitive ("to educate") must be compared to another infinitive ("to homeschool").'
      }
    ],
    questions: [
      {
        question: 'Identify the sentence with correct parallel structure:',
        options: [
          'The course teaches students how to research, write essays, and editing sources.',
          'The course teaches students how to research, writing essays, and editing sources.',
          'The course teaches students how to research, write essays, and edit sources.',
          'The course teaches students researching, writing essays, and how to edit.'
        ],
        correctIndex: 2,
        explanation: 'Option 3 matches three bare infinitives: "research", "write", "edit" in a parallel list.'
      },
      {
        question: 'Choose the option that maintains parallel structure:\n"We must focus on protecting forests, reducing emissions, and ________ renewable energy."',
        options: ['to promote', 'promoting', 'promote', 'the promotion of'],
        correctIndex: 1,
        explanation: 'The list uses gerunds ("protecting", "reducing"), so the third item must also be a gerund ("promoting").'
      },
      {
        question: 'Identify the error: "Automation saves time, lowers corporate overheads, and creates new jobs."',
        options: [
          'The verbs are not parallel.',
          'No error (all items are third-person singular present verbs).',
          '"saves" should be "saving".',
          '"creates" should be "to create".'
        ],
        correctIndex: 1,
        explanation: 'The list is parallel: "saves" (verb), "lowers" (verb), and "creates" (verb) are all in the exact same tense and singular form.'
      },
      {
        question: 'Complete the sentence:\n"The university is known for its academic excellence, modern research labs, and ________."',
        options: [
          'having active student organizations.',
          'active student organizations.',
          'to support student organizations.',
          'student organizations that are active.'
        ],
        correctIndex: 1,
        explanation: 'The first two items are noun phrases ("academic excellence", "modern research labs"). The third item should also be a clean noun phrase: "active student organizations".'
      },
      {
        question: 'Which of the following comparisons is parallel?',
        options: [
          'Public transport is more environmentally friendly than driving a private car.',
          'Public transport is more environmentally friendly than private cars.',
          'Using public transport is more environmentally friendly than private cars.',
          'To use public transport is friendlier than private cars.'
        ],
        correctIndex: 1,
        explanation: 'Option 2 compares a noun ("Public transport") to another noun ("private cars"). Option 1 and 3 mix gerund actions and nouns.'
      }
    ]
  },
  {
    id: 'punctuation',
    title: 'Punctuation & Conjunctions',
    description: 'Use commas, semicolons, and conjunctive adverbs correctly to link ideas.',
    explanation: 'Punctuation directly impacts your PTE grammar and written form scores. Do not use comma splices to join independent clauses. Use a semicolon (;) or a conjunction (and, but, so) instead. Furthermore, conjunctive adverbs like "however", "therefore", and "consequently" must be followed by a comma when starting a clause (e.g., "; however, they must...").',
    examples: [
      {
        wrong: 'Online education has some challenges however it represents a major shift.',
        correct: 'Online education has some challenges; however, it represents a major shift. (Or: ...challenges. However, it...)',
        note: '"However" must be separated from its clause with a comma, and the preceding clause must end in a period or semicolon.'
      },
      {
        wrong: 'If a student has self-discipline they will succeed in online courses.',
        correct: 'If a student has self-discipline, they will succeed in online courses.',
        note: 'When a dependent clause ("If...") starts a sentence, separate it from the main clause with a comma.'
      },
      {
        wrong: 'The results were conclusive, therefore the theory was accepted.',
        correct: 'The results were conclusive; therefore, the theory was accepted. (Or: The results were conclusive. Therefore, the...)',
        note: '"therefore" cannot join two independent clauses with just a comma. Use a semicolon and a comma.'
      }
    ],
    questions: [
      {
        question: 'Identify the sentence with correct punctuation:',
        options: [
          'Although, she studied hard she did not pass the exam.',
          'Although she studied hard, she did not pass the exam.',
          'Although she studied hard she did not, pass the exam.',
          'Although she studied hard she did not pass the exam.'
        ],
        correctIndex: 1,
        explanation: 'An introductory dependent clause ("Although...") must be followed by a comma before the main clause.'
      },
      {
        question: 'Choose the correct punctuation block:\n"Automation replaces routine labor ________ it creates demand for specialized roles."',
        options: [
          ', however,',
          '; however,',
          '. However',
          '; however'
        ],
        correctIndex: 1,
        explanation: 'To join two independent clauses, use a semicolon, the conjunctive adverb "however", and a comma: "; however,".'
      },
      {
        question: 'Identify the comma splice:',
        options: [
          'Since technology is evolving, we must adapt.',
          'Technology is evolving, so we must adapt.',
          'Technology is evolving, we must adapt.',
          'Technology is evolving; we must adapt.'
        ],
        correctIndex: 2,
        explanation: 'Option 3 joins two independent clauses with just a comma and no coordinating conjunction, which is a classic comma splice.'
      },
      {
        question: 'Where should a comma be placed?\n"Furthermore students who study online must manage their time carefully."',
        options: [
          'After " Furthermore "',
          'After " students "',
          'After " online "',
          'After " manage "'
        ],
        correctIndex: 0,
        explanation: 'Introductory transitions/adverbs like "Furthermore", "In addition", "Moreover" must be followed by a comma.'
      },
      {
        question: 'Complete the sentence with correct punctuation:\n"The project failed ________ the manager resigned."',
        options: [
          ', consequently',
          '; consequently,',
          'consequently,',
          '; consequently'
        ],
        correctIndex: 1,
        explanation: 'We use a semicolon before "consequently" and a comma after it to connect the two independent clauses: "; consequently,".'
      }
    ]
  }
];
