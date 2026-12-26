import { test as base, expect } from '@playwright/test';

// Network responses and console locations can differ by a URL fragment.
const requestUrl = (url: string) => url.split('#')[0];

const placeholderImage =
  '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"/>';

// biome-ignore lint/suspicious/noConfusingVoidType: The fixture provides no value, and use() takes no argument only when the type is void.
export const test = base.extend<{ browserDiagnostics: void }>({
  // Project cards show images hosted on other sites. Tests must not depend on
  // those sites or send traffic to them.
  context: async ({ context, baseURL }, use) => {
    const siteOrigin = new URL(baseURL as string).origin;
    await context.route(
      (url) => url.origin !== siteOrigin,
      (route) =>
        route.request().resourceType() === 'image'
          ? route.fulfill({
              contentType: 'image/svg+xml',
              body: placeholderImage,
            })
          : route.fallback(),
    );
    await use(context);
  },
  browserDiagnostics: [
    async ({ page }, use) => {
      const diagnostics: {
        text: string;
        type?: string;
        url?: string;
        line?: number;
        column?: number;
      }[] = [];
      const visitedDocuments = new Set<string>();
      const notFoundResponses = new Set<string>();
      page.on('framenavigated', (frame) => {
        if (frame === page.mainFrame()) {
          visitedDocuments.add(requestUrl(frame.url()));
        }
      });
      page.on('response', (response) => {
        if (
          response.status() === 404 &&
          response.frame() === page.mainFrame()
        ) {
          notFoundResponses.add(requestUrl(response.url()));
        }
      });
      page.on('pageerror', (error) =>
        diagnostics.push({ text: error.message }),
      );
      page.on('console', (message) => {
        if (['warning', 'error'].includes(message.type())) {
          diagnostics.push({
            text: `${message.type()}: ${message.text()}`,
            type: message.type(),
            url: requestUrl(message.location().url),
            line: message.location().lineNumber,
            column: message.location().columnNumber,
          });
        }
      });
      await use();
      // HTTP errors have no JS source position. Match the response to a URL
      // the main frame visited, including Astro's fetch-based page navigation.
      // Missing assets and application errors must still fail.
      const unexpected = diagnostics.filter(
        (diagnostic) =>
          !(
            diagnostic.type === 'error' &&
            notFoundResponses.has(diagnostic.url || '') &&
            visitedDocuments.has(diagnostic.url || '') &&
            diagnostic.line === 0 &&
            diagnostic.column === 0
          ),
      );
      expect(unexpected, 'Browser warnings and errors').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
