import type { Difficulty } from '../types';

export interface StaticPassage {
  id: string;
  title: string;
  difficulty: Difficulty;
  theme: string;
  text: string;
  modelSummary: string;
}

export interface StaticTopic {
  id: string;
  title: string;
  difficulty: Difficulty;
  theme: string;
  type: 'Agree/Disagree' | 'Advantage/Disadvantage' | 'Cause/Solution' | 'Opinion/Discussion';
  prompt: string;
  guidingPoints: string[];
}

export const staticPassages: StaticPassage[] = [
  // EASY PASSAGES
  {
    id: 'swt-easy-1',
    title: 'The Rise of E-Learning',
    difficulty: 'easy',
    theme: 'education',
    text: 'E-learning, or electronic learning, has become a very popular way for students to study in recent years. Instead of sitting in a traditional classroom, students can now access their lessons online from anywhere in the world. This type of learning uses computers, tablets, and smartphones to deliver educational materials. One of the main benefits of online learning is flexibility. Students can study at their own pace and choose the times that are best for them, which is helpful for those who have jobs or family duties. Additionally, e-learning offers a wide range of courses that might not be available in local schools. It also saves money because students do not need to travel or buy expensive paper textbooks. However, e-learning requires self-discipline, and some students miss the face-to-face interaction with teachers and classmates. Overall, while online education has some challenges, it represents a major shift in how we learn, making education more accessible to people everywhere.',
    modelSummary: 'Although e-learning offers flexibility, cost savings, and course variety for global students, it also requires self-discipline and lacks the face-to-face interaction of traditional classrooms.'
  },
  {
    id: 'swt-easy-2',
    title: 'Smartphones in the Classroom',
    difficulty: 'easy',
    theme: 'technology',
    text: 'Many schools are debating whether students should be allowed to use smartphones in class. Some teachers believe that smartphones are a major distraction that keeps students from paying attention to lessons. Students often use their phones to send messages, browse social media, or play games during class time. This behavior can lower their grades and disrupt the learning environment. On the other hand, some educators argue that smartphones are powerful learning tools. They can be used to research facts quickly, download educational apps, and participate in interactive quizzes. When used correctly under a teacher\'s guidance, smartphones can make learning more engaging and help students develop digital skills. In conclusion, smartphones in classrooms present both challenges and opportunities, and schools must find a balance by creating clear rules that limit distractions while encouraging educational benefits.',
    modelSummary: 'While smartphones can distract students and disrupt learning, they also serve as powerful educational tools when managed under clear school guidelines.'
  },
  {
    id: 'swt-easy-3',
    title: 'The Benefits of Remote Work',
    difficulty: 'easy',
    theme: 'business',
    text: 'Remote work, where employees work from home instead of an office, has changed the modern workplace. For employees, working from home saves time and money because they no longer have to commute. This allows them to spend more time with their families and achieve a better work-life balance. Many remote workers also report feeling less stressed and more productive because they can design their own comfortable work environment. For employers, offering remote work options can reduce the cost of renting large office buildings and paying for utilities. It also allows companies to hire talented people from different cities or countries. However, remote work can sometimes lead to feelings of loneliness and make it difficult for teams to collaborate effectively. In summary, remote work offers significant financial and personal benefits for both workers and companies, although managing communication remains a key challenge.',
    modelSummary: 'Remote work offers financial savings and improved productivity for both employees and employers, despite causing potential feelings of isolation and communication challenges.'
  },

  // MEDIUM PASSAGES
  {
    id: 'swt-medium-1',
    title: 'Deep-Sea Hydrothermal Vents',
    difficulty: 'medium',
    theme: 'science',
    text: 'In 1977, oceanographers exploring the Galápagos Rift made a startling discovery: hydrothermal vents on the ocean floor emitting superheated, mineral-rich water. Prior to this discovery, scientists believed that all marine life ultimately depended on sunlight and photosynthesis. However, these deep-sea vents, located in complete darkness thousands of meters below the surface, hosted thriving, complex ecosystems. Instead of plants, the foundation of these ecosystems is chemotrophic bacteria. These microbes convert toxic chemicals, such as hydrogen sulfide, into organic matter through a process called chemosynthesis. Larger organisms, including giant tube worms, blind crabs, and specialized shrimp, feed on these bacteria or form symbiotic relationships with them. This discovery revolutionized our understanding of biology, proving that life can flourish in extreme environments without solar energy. It also raised fascinating questions about the origin of life on Earth and the possibility of life existing in the oceans of icy moons in our solar system.',
    modelSummary: 'The discovery of deep-sea hydrothermal vents revolutionized biological science by proving that diverse marine ecosystems can survive in extreme darkness using chemosynthesis rather than photosynthesis.'
  },
  {
    id: 'swt-medium-2',
    title: 'Microplastics in Soil',
    difficulty: 'medium',
    theme: 'environment',
    text: 'While the pollution of marine environments by microplastics has received global attention, the impact on terrestrial ecosystems remains less understood but equally critical. Microplastics enter agricultural soils through sewage sludge, plastic mulching, and atmospheric deposition. Once in the soil, these minute plastic particles alter the physical properties of the earth, affecting its bulk density, water-holding capacity, and structural stability. This, in turn, impacts soil organisms. Earthworms, for example, ingest microplastics, which can cause internal damage, restrict their growth, and reduce their survival rates. Because earthworms play a crucial role in aerating soil and decomposing organic matter, their decline harms soil quality. Furthermore, microplastics can absorb toxic chemicals from the surrounding environment, potentially facilitating the transfer of pollutants into plants and agricultural crops, which raises concerns about food safety. Addressing soil microplastic pollution requires urgent research and stricter regulations on plastic usage in farming practices.',
    modelSummary: 'Terrestrial microplastic pollution alters soil structure and harms essential soil organisms like earthworms, raising serious concerns about agricultural health and food safety.'
  },
  {
    id: 'swt-medium-3',
    title: 'The History of Coffee Houses',
    difficulty: 'medium',
    theme: 'culture',
    text: 'Coffee houses first emerged in the Middle East during the 15th century before spreading rapidly to Europe in the 17th century, where they quickly became vital centers of social and intellectual life. Unlike traditional taverns, which served alcohol and often led to rowdy behavior, coffee houses offered a sober environment where people gathered to drink coffee, read newspapers, and debate ideas. These establishments became known as "penny universities" because for the price of a cup of coffee, anyone could enter and engage in high-level discussions with writers, politicians, and scientists. Different coffee houses attracted distinct clienteles; for instance, merchants and insurers gathered at Lloyd\'s Coffee House in London, which eventually evolved into the famous insurance market, Lloyd\'s of London. In this way, coffee houses played a crucial role in the development of modern financial systems, political journalism, and scientific exchange, acting as catalysts for the European Enlightenment.',
    modelSummary: 'Originating in the Middle East, coffee houses spread to Europe where they acted as sober centers of intellectual debate and commercial networking, thereby accelerating the Enlightenment.'
  },

  // HARD PASSAGES
  {
    id: 'swt-hard-1',
    title: 'The Psychology of Choices',
    difficulty: 'hard',
    theme: 'psychology',
    text: 'Modern consumer societies are characterized by an unprecedented abundance of choices. While conventional economic theory posits that maximizing choices directly correlates with increased consumer freedom and satisfaction, psychological research indicates a more complex reality. In his seminal work on the "paradox of choice," psychologist Barry Schwartz argues that an excess of options frequently induces cognitive overload and anxiety. When faced with numerous alternatives, consumers experience decision fatigue, making the process of choosing mentally exhausting. Consequently, they may defer decisions entirely or make poorer choices out of frustration. Furthermore, even when individuals make objective decisions, the abundance of rejected options fosters post-decision regret. They tend to imagine that one of the unchosen alternatives would have been superior, leading to decreased post-purchase satisfaction. Thus, while some choice is liberating, the hyper-proliferation of options in modern markets can diminish subjective well-being.',
    modelSummary: 'Contrary to traditional economic theories, psychological research suggests that an overabundance of choices leads to decision fatigue, cognitive overload, and reduced satisfaction due to anticipated regret.'
  },
  {
    id: 'swt-hard-2',
    title: 'Behavioral Economics and Nudges',
    difficulty: 'hard',
    theme: 'economics',
    text: 'Classical economics is built upon the assumption of the "rational agent"—an individual who consistently makes logical decisions that maximize utility. However, behavioral economics has systematically demonstrated that human decision-making is heavily influenced by cognitive biases and heuristics. To reconcile these systematic deviations from rationality with public policy, Richard Thaler and Cass Sunstein introduced the concept of "choice architecture" and "nudges." A nudge is any aspect of the choice architecture that alters people\'s behavior in a predictable way without forbidding any options or significantly changing their economic incentives. For example, structuring an retirement savings plan as an "opt-out" rather than an "opt-in" dramatically increases enrollment rates because it leverages human inertia. Critics argue that nudging can border on paternalistic manipulation, infringing upon individual autonomy. Nonetheless, governments increasingly deploy behavioral nudges to improve public health, environmental conservation, and financial security, presenting a subtle shift in governance models.',
    modelSummary: 'Leveraging insights from behavioral economics, policymakers use choice architecture and nudges to guide human decision-making toward positive societal outcomes without restricting choice, though this approach raises debates about paternalism.'
  },
  {
    id: 'swt-hard-3',
    title: 'The Ethical Implications of Artificial General Intelligence',
    difficulty: 'hard',
    theme: 'ethics',
    text: 'The pursuit of Artificial General Intelligence (AGI)—machines possessing cognitive capabilities comparable or superior to human intelligence—represents one of the most profound technological endeavors in human history. Unlike narrow AI, which excels at specific tasks, AGI would exhibit autonomous adaptability, reasoning, and self-improvement. This potential transition from tool to agent introduces unprecedented ethical dilemmas. A primary concern is the "alignment problem": ensuring that an autonomous, superintelligent entity\'s goals remain permanently aligned with human values and survival. Because an AGI could rapidly optimize for its programmed goals in ways unforeseen by creators, misaligned objectives could yield catastrophic outcomes. Additionally, the emergence of AGI challenges anthropocentric legal and philosophical frameworks, forcing us to re-evaluate concepts of consciousness, moral status, and rights. Managing this transition requires not only rigorous technical safety protocols but also global, interdisciplinary governance structures to prevent the monopolization of AGI capabilities and protect collective human welfare.',
    modelSummary: 'The development of Artificial General Intelligence introduces severe ethical risks, including the alignment problem and challenges to moral philosophy, necessitating global governance and strict safety protocols to ensure human welfare.'
  }
];

export const staticTopics: StaticTopic[] = [
  // EASY TOPICS
  {
    id: 'essay-easy-1',
    title: 'Children and Smartphones',
    difficulty: 'easy',
    theme: 'technology',
    type: 'Agree/Disagree',
    prompt: 'Should children under the age of 12 be allowed to own and use personal smartphones? Discuss your view and provide examples.',
    guidingPoints: [
      'Consider the social impact (connecting with friends, isolation)',
      'Think about academic distractions vs. learning apps',
      'Address physical health issues (screen time, sleep, exercise)',
      'Formulate a clear thesis statement stating your position'
    ]
  },
  {
    id: 'essay-easy-2',
    title: 'Online Shopping Benefits',
    difficulty: 'easy',
    theme: 'business',
    type: 'Advantage/Disadvantage',
    prompt: 'With the growth of online shopping, many traditional physical stores are closing. Discuss the advantages and disadvantages of this trend for consumers and local communities.',
    guidingPoints: [
      'Analyze the convenience and price benefits of e-commerce',
      'Reflect on the loss of local jobs and empty high streets',
      'Consider the environmental impact of delivery services',
      'Conclude by stating whether the advantages outweigh the disadvantages'
    ]
  },
  {
    id: 'essay-easy-3',
    title: 'Junk Food Consumption Solutions',
    difficulty: 'easy',
    theme: 'health',
    type: 'Cause/Solution',
    prompt: 'The consumption of junk food has risen rapidly among teenagers, leading to increased health issues. What are the main causes of this rise, and what measures can be taken to reduce it?',
    guidingPoints: [
      'Examine the influence of advertising and availability near schools',
      'Propose specific solutions, such as taxes, bans, or educational programs',
      'Discuss the role of parents versus government policy',
      'Make sure to outline both causes and solutions in separate paragraphs'
    ]
  },

  // MEDIUM TOPICS
  {
    id: 'essay-medium-1',
    title: 'Free University Education',
    difficulty: 'medium',
    theme: 'education',
    type: 'Opinion/Discussion',
    prompt: 'Some people argue that university education should be completely free and funded by the government. Others believe that students should pay tuition fees as they are the primary beneficiaries. Discuss both views and give your opinion.',
    guidingPoints: [
      'Examine the social benefits of free higher education (equality, social mobility)',
      'Argue the economic counterpoints (burden on taxpayers, risk of lowered education quality)',
      'Present a balanced view before taking a clear personal stance',
      'Use professional transitions between body paragraphs'
    ]
  },
  {
    id: 'essay-medium-2',
    title: 'Workplace Automation',
    difficulty: 'medium',
    theme: 'work/career',
    type: 'Agree/Disagree',
    prompt: 'The increasing automation of routine jobs by robots and AI will lead to widespread unemployment and economic inequality. To what extent do you agree or disagree with this statement?',
    guidingPoints: [
      'Consider historical patterns of technology replacing labor (e.g., Industrial Revolution)',
      'Analyze whether new types of jobs will emerge to offset the losses',
      'Reflect on the speed of current technological development compared to the past',
      'Provide a nuanced position, acknowledging both job displacement and creation'
    ]
  },
  {
    id: 'essay-medium-3',
    title: 'Urbanization and Environment',
    difficulty: 'medium',
    theme: 'environment',
    type: 'Cause/Solution',
    prompt: 'Rapid urbanization is putting immense pressure on natural resources and causing severe environmental degradation in major cities. Identify the key causes and suggest sustainable solutions.',
    guidingPoints: [
      'Detail causes like inadequate city planning, population influx, and transport emissions',
      'Suggest solutions such as green infrastructure, public transit expansion, and zoning laws',
      'Support your solutions with logical details on how they can be implemented',
      'Use formal transition markers and academic vocabulary'
    ]
  },

  // HARD TOPICS
  {
    id: 'essay-hard-1',
    title: 'Universal Basic Income',
    difficulty: 'hard',
    theme: 'economics',
    type: 'Opinion/Discussion',
    prompt: 'Universal Basic Income (UBI) is proposed as a solution to job displacement caused by technology. Proponents argue it guarantees financial security for all, while critics claim it is economically unsustainable and reduces work motivation. Discuss both sides and evaluate UBI.',
    guidingPoints: [
      'Evaluate UBI\'s potential to reduce poverty and support worker transition in the age of AI',
      'Critique the fiscal reality (funding mechanisms, inflationary risks)',
      'Discuss the psychological aspect of work and human motivation',
      'Adopt an academic tone and support arguments with theoretical economic concepts'
    ]
  },
  {
    id: 'essay-hard-2',
    title: 'Advanced AI Regulation',
    difficulty: 'hard',
    theme: 'ethics',
    type: 'Agree/Disagree',
    prompt: 'The development of advanced artificial intelligence should be subjected to strict international regulation, including moratoriums on training large models, to prevent existential risk to humanity. To what extent do you agree or disagree?',
    guidingPoints: [
      'Address the balance between technological innovation and safety safeguards',
      'Evaluate the feasibility of enforcing international regulations across different countries',
      'Discuss the existential risks (alignment, autonomous weapons, deepfakes)',
      'Take a definitive stance and defend it using well-structured arguments'
    ]
  },
  {
    id: 'essay-hard-3',
    title: 'Commercialization of Space',
    difficulty: 'hard',
    theme: 'society',
    type: 'Advantage/Disadvantage',
    prompt: 'Space exploration is increasingly driven by private corporations rather than government agencies. Discuss the advantages and disadvantages of this transition from state-sponsored to commercial space endeavors.',
    guidingPoints: [
      'Analyze the speed of innovation and cost reduction brought by private capital',
      'Contrast this with risks of monopolization, lack of scientific focus, and legal gaps (space debris, asteroid mining rights)',
      'Evaluate the ethical dimensions of privatized exploration vs. international scientific collaboration',
      'Synthesize your points into a clear final evaluation'
    ]
  }
];
