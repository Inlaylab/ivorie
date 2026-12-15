export interface Section {
  id: string
  title: string
  paragraphs: string[]
  bullets?: string[]
  code?: string
}

export const post = {
  title: 'How we cut build start time from 40 to 9 seconds',
  summary: 'Warm runner pools, a smaller base image, and one cache we should have had a year ago.',
  author: 'Ben Okafor',
  initials: 'BO',
  role: 'Platform engineer',
  date: '2026-12-08',
  dateLabel: 'Dec 8, 2026',
  minutes: 7,
  url: 'https://acme.example/blog/build-start-time',
  backHref: '#',
  sections: [
    {
      id: 'blog-post-01-start',
      title: 'Where the 40 seconds went',
      paragraphs: [
        'A build cannot run your code before it has a machine, an image and your cache. We measured each step on 12,000 builds from one week in October.',
        'The median build waited 40 seconds before the first command ran. Three steps made up almost all of it.',
      ],
      bullets: ['Booting a runner: 19 seconds', 'Pulling the base image: 14 seconds', 'Restoring the dependency cache: 7 seconds'],
    },
    {
      id: 'blog-post-01-pool',
      title: 'Keep runners warm',
      paragraphs: [
        'We now keep a small pool of booted runners in each region. A build takes one from the pool and the pool starts a replacement behind it.',
        'The pool size follows the last two weeks of traffic for that hour of the day. Idle runners cost less than we expected: about 3 percent of compute.',
      ],
    },
    {
      id: 'blog-post-01-image',
      title: 'Ship a smaller image',
      paragraphs: [
        'Our base image carried five language runtimes. Most builds use one. We split the image into a small base and one layer per runtime, and each runner keeps the base on disk.',
      ],
      code: '# acme.toml\n[build]\nruntime = "node-24"\ncache = ["node_modules", ".angular/cache"]',
    },
    {
      id: 'blog-post-01-result',
      title: 'What you get',
      paragraphs: [
        'The median start is now 9 seconds, and the slowest 5 percent start within 21 seconds. You do not need to change anything. Setting a runtime in your config file saves about 2 more seconds.',
      ],
    },
  ] as Section[],
}
