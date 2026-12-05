
import {readFile, writeFile, mkdir, copyFile, readdir} from 'node:fs/promises';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const output = join(root, 'dist');
const projects = JSON.parse(await readFile(join(root, 'site/projects.json'), 'utf8'));
const entries = Object.entries(projects);
const esc = (value) => String(value).replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
const projectHref = (id) => 'projects/' + id + '.html';
const github = 'https://github.com/Evan0145';
const section = (title, body) => '<section class="overview-section"><h2>' + esc(title) + '</h2>' + body + '</section>';
const paragraph = (value) => '<p>' + esc(value) + '</p>';
const link = (href, label, attrs='') => '<a href="' + href + '"' + attrs + '>' + label + '</a>';
function shell(title, description, prefix, active, body) {
  const items = [
    ['work', prefix + 'index.html#work','Selected work'],
    ['evidence', prefix + 'evidence.html','Evidence'],
    ['plan', prefix + 'grok-build.html','Grok Build plan'],
  ];
  const nav = items.map(([key, href, label]) => link(href,label,key===active?' aria-current="page"':'')).join('');
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="description" content="' + esc(description) + '"><meta name="color-scheme" content="light">' +
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'self\'; img-src \'self\'; base-uri \'none\'; form-action \'none\'">' +
    '<title>' + esc(title) + ' | Evan0145</title><link rel="stylesheet" href="' + prefix + 'assets/site.css"></head><body>' +
    '<a class="skip" href="#main">Skip to content</a><header class="masthead"><nav class="nav wrap" aria-label="Primary navigation">' +
    link(prefix+'index.html','Evan0145',' class="brand"') + '<div class="links">' + nav + '</div></nav></header>' +
    '<main id="main" tabindex="-1">' + body + '</main><footer class="footer"><div class="wrap"><small>Evan0145 · Developer portfolio</small>' +
    link(github,'GitHub profile') + '</div></footer></body></html>\n';
}
function figure(id, p, prefix, cls) {
  return '<figure class="' + cls + (id==='swipe'?' mobile':'')+'"><img src="'+prefix+'assets/'+id+'.png" alt="'+esc(p.alt)+'" width="'+p.width+'" height="'+p.height+'"><figcaption>'+esc(p.caption)+'</figcaption></figure>';
}
function card(id,p) {
  return '<article class="case case-'+id+'"><div class="case-copy"><div class="case-kicker">'+esc(p.kind)+'</div>' +
    '<h3>'+link(projectHref(id),esc(p.name))+'</h3>'+paragraph(p.summary)+'<p><small>'+esc(p.tag)+'</small></p></div>' +
    '<figure class="case-preview"><img src="assets/'+id+'.png" alt="" width="'+p.width+'" height="'+p.height+'"><figcaption>'+esc(p.preview)+'</figcaption></figure></article>';
}
const home = '<div class="hero wrap"><div><p class="identity">Evan0145 · Independent developer</p><h1>Research systems and practical apps</h1></div>' +
  '<div class="aside"><p>I bring an industrial and systems engineering background to quantitative research, machine learning and product development. I work on systems where data timing, review and recovery matter.</p>' +
  '<div class="hero-actions">'+link('#work','Explore the projects',' class="jump"')+link('grok-build.html','Grok Build plan',' class="jump"')+'</div></div></div>' +
  '<section id="work" class="work wrap"><h2>Selected work</h2><div class="work-list">'+entries.map(([id,p])=>card(id,p)).join('')+'</div></section>'+
  '<section class="wrap proposal"><h2>Working with Grok Build</h2><div><p>I plan to compare single-agent and independently reviewed work on time-series validation, data provenance, reminder retries and photo-review workflows.</p>'+
  link('grok-build.html','Read the proposed evaluation',' class="jump"')+'</div></section>';

function casePage(id,p) {
  return '<article class="page wrap">'+link('../index.html#work','All projects',' class="back"')+
    '<p class="case-kicker">'+esc(p.tag)+'</p><h1>'+esc(p.name)+'</h1><p class="lead">'+esc(p.summary)+'</p>'+
    '<div class="case-layout"><div><p class="capture-context">'+esc(p.preview)+'</p>'+figure(id,p,'../','evidence-shot')+
    link('../assets/'+id+'.png','Open full-size screenshot',' class="jump"')+
    section('Engineering challenge',paragraph(p.split))+
    section('What the evidence covers','<ul>'+p.proof.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul>'+paragraph(p.limit))+
    '</div><div>'+section('System flow','<ol class="diagram" aria-label="System flow">'+p.flow.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ol>')+
    section('Technology',paragraph(p.stack))+
    section('Proposed Grok Build task',paragraph(p.next)+link('../grok-build.html','Evaluation and feedback plan',' class="jump"'))+'</div></div></article>';
}
const rows = (items) => '<dl class="grid-table">'+items.map(([key,value])=>'<dt>'+esc(key)+'</dt><dd>'+esc(value)+'</dd>').join('')+'</dl>';
const evidence = '<article class="page wrap doc"><h1>Evidence</h1><p class="lead">What was checked in source, exercised in isolation, and captured in a running app.</p>'+
  section('Project verification','<ul>'+entries.map(([id,p])=>'<li>'+link(projectHref(id),esc(p.name))+'<br>'+esc(p.verification)+'</li>').join('')+'</ul>')+
  section('How the software was verified',paragraph('The review used pinned Git snapshots and selected existing tests. Browser captures came from isolated applications with generated inputs or built-in demo content. The case pages state what each capture and test run covers.')+
  paragraph('The portfolio contains the screenshots and engineering summaries. The source repositories, operating datasets and test logs stay private.'))+
  section('How review affects the work',paragraph('Sports Quant Lab documents separate developer and reviewer roles, followed by owner approval. In the venue-classification milestone, review led to a corrected venue identity and a deterministic tie rule. Git records the patch and the follow-up review.')+
  paragraph('In CryptoQuantLab, a review follow-up added a test that perturbs data inside the embargo and checks that the evaluated fold stays unchanged. This is the pattern I want to repeat with Grok Build: turn review findings into checks that can run again.'))+
  '</article>';
const tasks = [
  ['CryptoQuantLab','Trace timestamp ownership through the data, feature, label and validation layers. Deliver a source map, a small patch and a future-row perturbation proof.'],
  ['Sports Quant Lab','Follow snapshot provenance from ingestion to the API. Give a separate agent the neutral-site and missing-value checks. Compare what agents report at each handoff.'],
  ['Daykeep','Run a longer cross-module task that exercises scheduler, dispatcher and the UI. Resume from a saved checkpoint, then check clock-controlled retries and duplicate notifications.'],
  ['SwipeVault Lite','Trace a gesture through UI state and persistence, then narrow the patch with a widget regression test and an independent review of partial confirmation.'],
];
const metrics = [
  ['Task completion','Accepted tasks divided by assigned tasks. Acceptance requires every predeclared behavior and deliverable.'],
  ['Test pass rate','Passed required checks divided by required checks. Report skipped and infrastructure-blocked checks explicitly.'],
  ['Code quality','Blind 0–2 scores for correctness, maintainability, scope and explanation. Report the four scores and total out of eight.'],
  ['Regressions','New failures against the unchanged baseline. Count separately by severity and by test or manual detection.'],
  ['Context understanding','Correct answers divided by predeclared invariants about paths, data contracts and behavior. Score before editing.'],
  ['Execution time','Compare median wall time, human intervention time and time to first useful patch. Include timeouts and the cap.'],
  ['Tool reliability','Expected successful calls divided by attempted calls. Record failure class, recovery and retry count.'],
];
const plan='<article class="page wrap doc"><h1>Grok Build evaluation</h1><p class="lead">A proposed evaluation on real engineering problems with safe, reproducible fixtures.</p>'+
  section('Four pilot tasks',rows(tasks))+
  section('How the comparison would run',paragraph('Start with the CryptoQuantLab embargo task and ask for one held-out perturbation regression. Run each of four tasks three times in each of three modes: the current solo workflow, Grok Build solo, and Grok Build with a reviewer agent. Reset to the pinned fixture each time. Share the same task brief, baseline and budgets, and give the reviewer agent a separate rubric. Counterbalance mode order, report blocked runs, and have a separate person score anonymized diffs. The owner decides whether to adopt each change.')+
  paragraph('The evaluation starts with read-only mapping, then permits edits in an isolated working copy. Provider credentials, personal data, native photo libraries, and trading inputs stay outside the test environment.'))+
  section('What to measure',rows(metrics))+
  section('What I would send to the team',paragraph('For each reproducible issue I would send the tool version, platform, workflow mode, approved minimal fixture, prompt and steps, expected and observed behavior, repeat rate, impact and a redacted trace. I would attach a regression test where possible and retest the repro after a fix.')+
  paragraph('The pilot has not run. Its results will be reported after access and verification.')+
  link('https://grok.com/builders','Official Grok for Builders program',' class="jump"'))+'</article>';

const pages = new Map([
  ['index.html',shell('Developer portfolio','Selected engineering projects by Evan0145.','','work',home)],
  ['evidence.html',shell('Evidence','Source, fixture and test evidence.','','evidence',evidence)],
  ['grok-build.html',shell('Grok Build evaluation','Proposed coding-agent evaluation.','','plan',plan)],
  ...entries.map(([id,p])=>[projectHref(id),shell(p.name,p.summary,'../','',casePage(id,p))]),
]);
await mkdir(join(output,'assets'),{recursive:true});
await mkdir(join(output,'projects'),{recursive:true});
for (const [name,html] of pages) await writeFile(join(output,name),html);
await copyFile(join(root,'site/site.css'),join(output,'assets/site.css'));
for (const [id] of entries) {
  await copyFile(join(root,'site/assets',id+'.png'),join(output,'assets',id+'.png'));
}
console.log('Built '+pages.size+' pages.');
