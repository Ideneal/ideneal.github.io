export interface Post {
  /** Stable identifier, used by `cat <slug>`. */
  slug: string;
  title: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  description?: string;
  url: string;
}

// Newest first.
export const posts: readonly Post[] = [
  {
    slug: 'phpunit-virtual-filesystem',
    title: 'PHPUnit — Mocking the real file system',
    date: '2019-10-15',
    description: 'How to use a stream wrapper for a virtual file system and have fun!',
    url: 'https://medium.com/swlh/phpunit-mocking-the-real-file-system-f6da6d1802cf',
  },
  {
    slug: 'solid-principles-php',
    title: 'SOLID Principles Simplified with Examples in PHP',
    date: '2019-08-23',
    description: 'The SOLID principles that every developer should know',
    url: 'https://levelup.gitconnected.com/solid-principles-simplified-php-examples-based-dc6b4f8861f6',
  },
  {
    slug: 'hash-based-urls-spa',
    title: 'Why using hash based urls in your React SPA will save you more time than you think?',
    date: '2019-07-24',
    url: 'https://itnext.io/why-using-hash-based-urls-in-your-react-spa-will-save-you-more-time-than-you-think-a21e2c560879',
  },
  {
    slug: 'jwt-spa-authentication',
    title: 'Securing Authentication in a SPA Using JWT Token — The coolest way',
    date: '2019-07-08',
    description:
      'In this post we will explore the right way to use JWT token in a Single Page Application and HOW to manage it in order to avoid security issues.',
    url: 'https://medium.com/@ideneal/securing-authentication-in-a-spa-using-jwt-token-the-coolest-way-ab883bc372b6',
  },
  {
    slug: 'symfony4-json-forms',
    title: 'How to handle JSON requests using forms on Symfony 4 and getting a clean code',
    date: '2019-07-02',
    description: 'The cleanest way to deal with JSON form request',
    url: 'https://medium.com/@ideneal/how-to-handle-json-requests-using-forms-on-symfony-4-and-getting-a-clean-code-67dd796f3d2f',
  },
  {
    slug: 'symfony4-rest-exceptions',
    title: 'Symfony 4 — A good way to deal with exceptions for REST API',
    date: '2019-06-19',
    url: 'https://medium.com/@ideneal/symfony-4-a-good-way-to-deal-with-exceptions-for-rest-api-afd8b615c923',
  },
  {
    slug: 'symfony4-encore-env',
    title: 'How to export Symfony 4 environment variables into front-end application with Encore',
    date: '2019-05-26',
    url: 'https://medium.com/@ideneal/how-to-export-symfony-4-environment-variables-into-front-end-application-with-encore-ed45463bee5a',
  },
];
