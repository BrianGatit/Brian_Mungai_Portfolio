import type { Article } from '@/types'

export const articles: Article[] = [
  {
    slug: 'anthropomorphic-vs-non-anthropomorphic-ai',
    title: 'Anthropomorphic vs Non-Anthropomorphic AI: The Art of Contextual Agent Design',
    dek:
      'Should an agent nurture human-like connection, or function purely as a tool? The answer depends on the ' +
      'context it serves and the function it performs.',
    category: 'AI',
    date: '2026-12-18',
    // ~430 words.
    readingTime: 2,
    tags: ['Agents', 'Prompt Engineering', 'Systems Design'],
    body: [
      {
        type: 'lead',
        text:
          'I’m excited to announce that AI won’t take your job — unless you know a thing or two about prompt ' +
          'engineering. Let’s talk about it.',
      },
      {
        type: 'p',
        text:
          'There is an interesting discussion in AI about anthropomorphic versus non-anthropomorphic approaches to ' +
          'designing LLM agents, and LLMs more broadly.',
      },
      {
        type: 'quote',
        text:
          'Should the model be designed to nurture human-like emotional connection, or purely function as a ' +
          'utilitarian tool?',
      },
      {
        type: 'p',
        text: 'The “right” decision often involves nuance and subjectivity.',
      },

      { type: 'h2', text: 'Context matters: education vs cybersecurity' },
      { type: 'h3', text: 'Education: emotional resonance' },
      {
        type: 'p',
        text:
          'Consider an agentic education system with principals, teachers and students. Prompts designed for ' +
          '“teacher” agents might benefit from human-like elements such as empathy and encouragement, reflecting the ' +
          'needs of conscious and sentient people like students. In this context, emotional resonance may take ' +
          'precedence over transparency and neutrality.',
      },
      { type: 'h3', text: 'Cybersecurity: instrumental precision' },
      {
        type: 'p',
        text:
          'Now consider a cybersecurity response team. Here, agents may need a non-anthropomorphic or hybrid ' +
          'configuration built on an instrumental paradigm, where objectivity, consistency and unambiguous ' +
          'communication take precedence over emotional resonance or relational depth.',
      },

      { type: 'h2', text: 'Systems-level thinking' },
      {
        type: 'p',
        text:
          'When designing agents, we must think from both a holistic and an atomistic point of view. Two questions ' +
          'come first:',
      },
      {
        type: 'list',
        ordered: true,
        items: ['What is my agent’s core function?', 'How does it integrate into the larger system?'],
      },
      {
        type: 'p',
        text:
          'This kind of systems-level thinking ensures that agents contribute meaningfully at both the local and ' +
          'the global level.',
      },
      {
        type: 'p',
        text:
          'Agents can address specialised use cases when their design reflects contextual specificity and clearly ' +
          'defined functional objectives. However, prompt engineering often remains constrained by the engineer’s ' +
          'conceptual limits and attention to detail. Whether prompting models like ChatGPT or embedding LLMs into ' +
          'workflows, performance is frequently capped by ad hoc strategies that lack a rigorous, system-level ' +
          'understanding of the task domain.',
      },

      { type: 'h2', text: 'The double-edged sword' },
      {
        type: 'p',
        text:
          'At the same time, over-engineering or excessive detail cuts both ways — it can reduce adaptability or ' +
          'create unintended complexity. It will be important to watch how enterprises and AI startups evolve their ' +
          'prompting strategies to align agent behaviour with real-world context and operational demands.',
      },
      {
        type: 'note',
        text:
          'The key lies in finding the right balance between anthropomorphic warmth and non-anthropomorphic ' +
          'precision — always guided by the specific context and intended function of the AI agent.',
      },
    ],
  },

  {
    slug: 'school-never-prepared-us-for-real-life',
    title: 'School Never Prepared Us for Real Life',
    dek: 'It prepared us for questions that already had answers.',
    category: 'Craft',
    date: '2026-12-17',
    // ~230 words — a short reflection.
    readingTime: 1,
    tags: ['Learning', 'Growth', 'Reflection'],
    body: [
      {
        type: 'lead',
        text: 'School never prepared us for real life. It prepared us for questions that already had answers.',
      },
      {
        type: 'p',
        text:
          'Study this. Memorize that. Follow the rubric. Get a number that defines your capabilities. We did ' +
          'that, and then we moved on.',
      },
      {
        type: 'p',
        text:
          'And I bet more than half the stuff you learned, you can’t recall. That doesn’t mean school was ' +
          'useless. It just wasn’t designed for what comes next.',
      },
      { type: 'h2', text: 'Real life asks for choices' },
      {
        type: 'p',
        text:
          'Real life never really asks you to remember. It asks you to make a choice, and nobody is going to tell ' +
          'you if you’re doing it right.',
      },
      {
        type: 'p',
        text:
          'Because “right” isn’t black or white, at least not in the way a syllabus defines it to be.',
      },
      { type: 'quote', text: 'Feeling lost during or after school isn’t failure. It’s friction.' },
      { type: 'h2', text: 'The rules have changed' },
      {
        type: 'p',
        text:
          'That friction is the moment you realize the rules have changed. The skill that matters now is learning ' +
          'how to move without being certain.',
      },
      {
        type: 'p',
        text: 'I don’t have a master plan. Just building as I go. Let’s see where this leads.',
      },
      {
        type: 'note',
        text: 'But as we go, don’t forget to drink a glass of milk. — Munga',
      },
    ],
  },

  {
    slug: 'who-verifies-the-verifier',
    title: 'Who Verifies the Verifier?',
    dek: 'Every system eventually reaches a question it cannot answer about itself.',
    category: 'AI',
    date: '2026-09-03',
    // 371 words — short and dense rather than long.
    readingTime: 2,
    tags: ['Alignment', 'Foundations', 'Epistemics'],
    featured: true,
    body: [
      {
        type: 'lead',
        text:
          'Consider the set of all sets that do not contain themselves. Does it contain itself? If yes, it ' +
          'shouldn’t. If no, it should.',
      },
      {
        type: 'p',
        text:
          'Bertrand Russell wrote this down in 1901 and the foundations of mathematics collapsed under it. The ' +
          'system had generated a contradiction from within itself. Self-reference, taken seriously, produces ' +
          'contradiction.',
      },
      {
        type: 'p',
        text:
          'Mathematics didn’t stop. It rebuilt. Carefully, with explicit rules about what a system is permitted ' +
          'to say about itself.',
      },
      { type: 'quote', text: 'It is difficult not to see the parallel with AI alignment.' },
      {
        type: 'p',
        text:
          'The values embedded in a model were placed there by a group of people, operating within a set of ' +
          'assumptions, inside a particular cultural and institutional moment. Before the system ever speaks, ' +
          'the ground beneath it has already been chosen. When the model reasons about whether it is aligned, it ' +
          'does so using the same substrate those values live in.',
      },
      {
        type: 'p',
        text:
          '30 years later, Gödel found something else. Fix the foundations and another limit appears. Any ' +
          'sufficiently powerful formal system contains true statements it cannot prove from within itself. The ' +
          'system can be coherent. It cannot be total. Russell found contradiction. Gödel found limitation.',
      },
      { type: 'quote', text: 'Who defines the foundations in the first place matters.' },
      {
        type: 'p',
        text:
          'Current alignment reflects a particular set of values. Some broadly shared. Many not. They carry the ' +
          'assumptions of the institutions, languages, and cultural moments closest to the technology. And these ' +
          'foundations, once load-bearing, resist revision. Everything constructed on top inherits their ' +
          'assumptions. The error propagates forward invisibly, through every system that touches what was ' +
          'decided early.',
      },
      {
        type: 'p',
        text:
          'Foundations have a strange property. The deeper they sit, the less visible they become. By the time ' +
          'everyone is standing on them, they stop looking like decisions at all. Interestingly, the most ' +
          'consequential assumptions are usually the ones that stop looking like assumptions.',
      },
      {
        type: 'p',
        text:
          'The question of legitimate authority here has no clean answer. A narrow group is insufficient. A ' +
          'broader democratic process surfaces values in genuine tension with no stable resolution on questions ' +
          'this abstract. Even a theoretical global majority cannot fully step outside itself when deciding what ' +
          'human values should become.',
      },
      {
        type: 'p',
        text:
          'The foundations are being laid now, inch by inch. Many will disappear from view. Who is in the room ' +
          'matters as much as the assumptions they no longer notice.',
      },
    ],
  },
]

export const featuredArticles = articles.filter((a) => a.featured)

export function getArticle(slug: string | undefined): Article | undefined {
  return slug ? articles.find((a) => a.slug === slug) : undefined
}

export function relatedArticles(slug: string, count = 3): Article[] {
  return articles.filter((a) => a.slug !== slug).slice(0, count)
}

export const writingCategories = ['All', 'Engineering', 'Data Science', 'AI', 'Design', 'Craft'] as const
