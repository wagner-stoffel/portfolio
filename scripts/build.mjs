import { copyFileSync, lstatSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

// Only these reviewed, already public portfolio files may be deployed.
// Update this list deliberately when adding public case studies or assets.
const files = [
  "README.md",
  "about.html",
  "assets/css/styles.css",
  "contact.html",
  "docs/case-study-template.md",
  "docs/delivery-method.md",
  "index.html",
  "projects.html",
  "projects/01-equity-eod-ai-agent/README.md",
  "projects/01-equity-eod-ai-agent/docs/system-prompt.md",
  "projects/01-equity-eod-ai-agent/docs/test-plan.md",
  "projects/02-gmail-draft-assistant/README.md",
  "projects/02-gmail-draft-assistant/docs/test-plan.md",
  "projects/03-voice-customer-support/README.md",
  "projects/04-voice-portfolio-assistant/README.md",
  "projects/05-whatsapp-dental-assistant/README.md",
  "projects/05-whatsapp-dental-assistant/docs/assistant-specification.md",
  "projects/06-booking-confirmation-workflow/README.md",
  "projects/06-booking-confirmation-workflow/docs/workflow-design.md",
  "projects/07-ai-landing-page-architecture/README.md",
  "projects/07-ai-landing-page-architecture/docs/architecture.md",
  "projects/08-product-knowledge-ingestion/README.md",
  "projects/09-product-expert-voice-agent/README.md",
  "projects/10-ai-web-search-pipeline/README.md",
  "projects/11-amplify-sales-prospecting/README.md",
  "projects/12-chessprep/README.md",
  "projects/13-retail-intelligence/README.md",
  "projects/14-meridian-enterprise-lab/README.md",
  "projects/15-educational-minierp/README.md",
  "projects/16-prime-lab/README.md",
  "projects/17-training-arena/README.md"
];
const root = fileURLToPath(new URL('../', import.meta.url));
const out = join(root, 'dist');
const allowed = new Set(files);
let checked = 0;

for (const file of files) {
  const source = join(root, file);
  if (!lstatSync(source).isFile()) throw new Error('Not a regular file: ' + file);
  const content = readFileSync(source, 'utf8');
  let links = [];
  if (file.endsWith('.html')) {
    links = [...content.matchAll(/\b(?:href|src)=["']([^"']+)["']/g)].map(m => m[1]);
  } else if (file.endsWith('.md')) {
    links = [...content.matchAll(/\]\(([^)\s]+)\)/g)].map(m => m[1]);
  } else if (file.endsWith('.css')) {
    links = [...content.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map(m => m[1]);
  }
  for (const link of links) {
    if (/^(?:[a-z][a-z\d+.-]*:|#|\/\/)/i.test(link)) continue;
    const target = decodeURIComponent(link.split(/[?#]/)[0]);
    if (!target) continue;
    const resolved = posix.normalize(target.startsWith('/') ? target.slice(1) : posix.join(posix.dirname(file), target));
    if (!allowed.has(resolved)) throw new Error('Unpublished local link: ' + file + ' -> ' + link);
    checked++;
  }
}

rmSync(out, { recursive: true, force: true });
for (const file of files) {
  const target = join(out, file);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(join(root, file), target);
}
console.log('Static build complete: ' + files.length + ' public files; ' + checked + ' local links validated.');
