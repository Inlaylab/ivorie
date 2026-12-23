export interface Question {
  id: string
  question: string
  answer: string
}

export const questions: Question[] = [
  { id: 'trial', question: 'Is there a free trial?', answer: 'Yes. Pro is free for 14 days and needs no card. When it ends, your projects move to Hobby and keep serving.' },
  { id: 'frameworks', question: 'Which frameworks can I deploy?', answer: 'Anything with a build command or a Dockerfile. Acme reads the common frameworks on its own and writes the settings to acme.json.' },
  { id: 'rollback', question: 'How do I undo a bad release?', answer: 'Pick an earlier deploy and press Roll back, or run acme rollback. No rebuild runs, so it takes under a minute.' },
  { id: 'minutes', question: 'What happens when I run out of build minutes?', answer: 'On Hobby, new builds wait until the next month. On Pro and Scale they keep running, and extra minutes are billed at $8 per 1,000.' },
  { id: 'regions', question: 'Where does my data live?', answer: 'In the regions you pick. Builds, logs and storage for an EU project stay in the EU.' },
  { id: 'leave', question: 'Can I take my projects elsewhere?', answer: 'Yes. Your code stays in your repository, and acme export writes your environment variables and storage to files.' },
]
