// Standalone teaching sources. LAB slots are populated by the registered control choices.
export const patterns = {
  'navigation': {
    title: 'Website navigation header',
    html: `<header class="site-header" dir="LABdirection">
  <a class="brand" href="/">The Cascade Lounge</a>
  <nav class="site-nav" aria-label="Primary">
    <a href="/articles">Articles</a>
    <a href="/resources">Resources</a>
    <a href="/about">About</a>
  </nav>
  <a class="account" href="/account">My account</a>
</header>`,
    css: `.site-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem 2rem;
}
.site-nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}
.account {
  margin-inline-start: auto;
}`,
  },
  'toolbar': {
    title: 'Search and filter toolbar',
    html: `<section aria-label="All invoices">
  <h2>All invoices</h2>
<div class="toolbar">
  <input class="toolbar-search" type="search"
    aria-label="Search invoices" placeholder="Search invoices...">
  <button type="button">Filter</button>
  <button type="button">LABexport</button>
</div>
  <ul class="invoices">
    <li>Invoice 1042 <strong>$240.00</strong></li>
    <li>Invoice 1043 <strong>$186.00</strong></li>
  </ul>
</section>`,
    css: `.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}
.toolbar-search {
  flex: 1 1 12rem;
  min-inline-size: 0;
  max-inline-size: 100%;
  box-sizing: border-box;
}
.toolbar > button {
  flex: 0 1 auto;
  max-inline-size: 100%;
  overflow-wrap: anywhere;
}`,
  },
  'actions': {
    title: 'Button groups and action bars',
    html: `<div class="action-bar">
LABdelete
  <button type="button">Cancel</button>
  <button type="submit">LABsave</button>
</div>`,
    css: `.action-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: LABalignment;
  gap: 0.5rem;
}
.action-bar > button {
  max-inline-size: 100%;
  overflow-wrap: anywhere;
}
.delete-action {
  margin-inline-end: LABmargin;
}`,
  },
  'equal-cards': {
    title: 'Equal-width, equal-height cards',
    html: `<div class="card-list">
  <article class="card"><h2>Flexbox</h2><p>Arrange elements along an axis.</p></article>
  <article class="card"><h2>Logical properties</h2><p>Build adaptable interfaces that respond to writing direction.</p></article>
  <article class="card"><h2>CSS layers</h2><p>Organize the cascade.</p></article>
</div>`,
    css: `.card-list {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: 1rem;
}
.card {
  flex: 1 1 15rem;
  min-inline-size: 0;
  box-sizing: border-box;
  max-inline-size: LABmaximum;
  overflow-wrap: anywhere;
  padding: 1rem;
}`,
  },
  'card-footers': {
    title: 'Cards with bottom-aligned actions',
    html: `<div class="card-list">
  <article class="card">
    <h2>Flexbox</h2>
    <p>Arrange items along an axis.</p>
    <footer class="card-actions"><a href="/articles/flexbox">Read about Flexbox</a></footer>
  </article>
  <article class="card">
    <h2>Logical properties</h2>
    <p>Build adaptable interfaces that respond to a change in writing direction, from the page margins to the space between a label and its icon.</p>
    <footer class="card-actions"><a href="/articles/logical-properties">Read about Logical properties</a></footer>
  </article>
  <article class="card">
    <h2>CSS layers</h2>
    <p>Organize the cascade.</p>
    <footer class="card-actions"><a href="/articles/css-layers">Read about CSS layers</a></footer>
  </article>
</div>`,
    css: `.card-list {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: 1rem;
}
.card {
  display: flex;
  flex-direction: column;
  flex: 1 1 15rem;
  min-inline-size: 0;
  gap: 1rem;
  padding: 1rem;
  overflow-wrap: anywhere;
}
.card > h2,
.card > p { margin: 0; }
.card-actions { margin-block-start: LABmargin; }`,
  },
  'sidebar': {
    title: 'Sidebar and main content',
    html: `<div class="workspace">
  <aside class="sidebar">
    <nav aria-label="Workspace">
      <a href="/overview">Overview</a>
      <a href="/projects">Projects</a>
      <a href="/reports">Reports</a>
      <a href="/settings">Settings</a>
    </nav>
  </aside>
  <main class="workspace-content"><h1>Overview</h1><p>Projects <strong>12</strong> · Completed <strong>8</strong></p><h2>Recent activity</h2><p>Design review completed.</p></main>
</div>`,
    css: `.workspace {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: 1.5rem;
}
.sidebar {
  flex: 1 1 15rem;
  min-inline-size: min(100%, 15rem);
}
.workspace-content {
  flex: 999 1 30rem;
  min-inline-size: min(100%, 30rem);
  overflow-wrap: anywhere;
}
.sidebar > nav {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}`,
  },
  'dialog': {
    title: 'Dialogs and modals',
    html: `<dialog class="dialog" aria-labelledby="dialog-title">
  <form method="dialog" class="dialog-layout">
    <header class="dialog-header"><h2 id="dialog-title">Edit project</h2></header>
    <div class="dialog-body">
      <label for="project-name">Project name</label>
      <input id="project-name" name="project-name" value="Website redesign">
      <label for="project-description">Description</label>
      <textarea id="project-description" name="description">Review the new project outline.</textarea>LABextra
    </div>
    <footer class="dialog-footer">
      <button value="cancel" formnovalidate>Cancel</button>
      <button value="save">Save changes</button>
    </footer>
  </form>
</dialog>`,
    css: `.dialog {
  inline-size: min(36rem, calc(100% - 2rem));
  max-block-size: calc(100dvh - 2rem);
  box-sizing: border-box;
  border: 1px solid currentColor;
  padding: 0;
  overflow: auto;
}
.dialog-layout {
  display: flex;
  flex-direction: column;
  max-block-size: calc(100dvh - 2rem - 2px);
}
.dialog-header,
.dialog-footer { flex: 0 0 auto; padding: 1rem; }
.dialog-body {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-block-size: 0;
  overflow: auto;
  gap: 0.75rem;
  padding: 1rem;
}
.dialog-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.5rem;
}
@media (max-height: 25rem) {
  .dialog-layout { max-block-size: none; }
  .dialog-body { overflow: visible; }
}
.dialog-body > label,
.dialog-body > input,
.dialog-body > textarea,
.dialog-body > p { flex-shrink: 0; }`,
  },
  'people': {
    title: 'Media objects and list items',
    html: `<article class="person">
  <span class="person-avatar" aria-hidden="true">AM</span>
  <div class="person-details"><h2>LABname</h2><p>Product Designer</p></div>
  <a href="/people/alex" aria-label="View profile of LABname">View profile</a>
</article>
<article class="person">
  <span class="person-avatar" aria-hidden="true">JT</span>
  <div class="person-details"><h2>Jordan Taylor</h2><p>Senior Front-end Developer</p></div>
  <a href="/people/jordan" aria-label="View profile of Jordan Taylor">View profile</a>
</article>
<article class="person">
  <span class="person-avatar" aria-hidden="true">SC</span>
  <div class="person-details"><h2>Sam Carter</h2><p>Accessibility Specialist</p></div>
  <a href="/people/sam" aria-label="View profile of Sam Carter">View profile</a>
</article>`,
    css: `.person {
  display: flex;
  flex-wrap: LABwrap;
  align-items: center;
  gap: 0.75rem;
}
.person-avatar {
  flex: 0 LABshrink auto;
  min-inline-size: 0;
  inline-size: 3rem;
  block-size: 3rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.person-details {
  flex: 1 1 8rem;
  min-inline-size: 0;
  overflow-wrap: anywhere;
}
.person-details > h2,
.person-details > p { margin: 0; }
.person > a {
  flex: 0 1 auto;
  max-inline-size: 100%;
  overflow-wrap: anywhere;
}`,
  },
  'tags': {
    title: 'Tags, chips and filter pills',
    html: `<section aria-labelledby="topics-title">
  <h2 id="topics-title">Browse CSS topics</h2>
<ul class="tag-list" role="list" aria-label="CSS topics">
  <li><a href="/topics/flexbox">Flexbox</a></li>
  <li><a href="/topics/accessibility">Accessibility</a></li>
  <li><a href="/topics/logical-properties">Logical properties</a></li>
  <li><a href="/topics/selectors">Selectors</a></li>
  <li><a href="/topics/container-queries">Container queries</a></li>
  <li><a href="/topics/typography">Typography</a></li>
  <li><a href="/topics/animation">Animation</a></li>
  <li><a href="/topics/custom-properties">Custom properties</a></li>
</ul>
</section>`,
    css: `.tag-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  list-style: none;
  margin: 0;
  padding: 0;
}
.tag-list > li {
  flex: LABgrow 1 auto;
  min-inline-size: 0;
  max-inline-size: 100%;
}
.tag-list a {
  display: block;
  padding: 0.375rem 0.75rem;
  border: 1px solid currentColor;
  border-radius: 999px;
  overflow-wrap: anywhere;
}
#topics-title { margin-block: 0 0.75rem; }`,
  },
  'shell': {
    title: 'Full-page application shell',
    html: `<div class="app-shell">
  <header class="app-header">My application</header>
  <main class="app-content"><h1>Dashboard</h1>
    <h2>Recent activity</h2><p>Project brief updated.</p>LABextra</main>
  <footer class="app-footer">All systems operational</footer>
</div>`,
    css: `body { margin: 0; }
.app-shell {
  display: flex;
  flex-direction: column;
  min-block-size: 100vh;
  min-block-size: 100dvh;
}
.app-header,
.app-footer { flex: 0 0 auto; }
.app-content { flex: 1 1 auto; }`,
  },
  'dashboard': {
    title: 'Responsive dashboard panels',
    html: `<section class="dashboard" aria-label="Metrics">
LABmetrics
</section>`,
    css: `.dashboard { display: flex; flex-wrap: wrap; gap: 1rem; }
.metric {
  display: flex;
  flex-direction: column;
  flex: LABsizing;
  min-inline-size: 0;
  gap: 0.5rem;
  padding: 1rem;
  overflow-wrap: anywhere;
}
.metric > h2,
.metric > p { margin: 0; }`,
  },
  'form': {
    title: 'Responsive forms',
    html: `<form class="profile-form" aria-labelledby="form-title">
  <h2 id="form-title">Personal information</h2>
  <div class="form-row">
    <div class="form-field">
      <label for="first-name">First name</label>
      <input id="first-name" name="firstName" value="Alex">
    </div>
    <div class="form-field">
      <label for="last-name">Last name</label>
      <input id="last-name" name="lastName" value="Morgan">
    </div>
  </div>
  <div class="form-field">
    <label for="email">Email address</label>
    <input id="email" name="email" type="email" value="alex@example.test">
  </div>
  <div class="form-actions">
    <button type="button">Cancel</button>
    <button type="submit">Save changes</button>
  </div>
</form>`,
    css: `.profile-form { display: flex; flex-direction: column; gap: 1.25rem; }
.form-row { display: flex; flex-wrap: wrap; gap: 1rem; }
.form-field {
  display: flex;
  flex-direction: column;
  min-inline-size: 0;
  gap: 0.375rem;
}
.form-row > .form-field { flex: 1 1 12rem; }
.form-field > input {
  inline-size: 100%;
  min-inline-size: 0;
  box-sizing: border-box;
}
.form-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.5rem;
}`,
  },
  'split': {
    title: 'Split-screen layouts',
    html: `<main class="split-layout">
  <section class="split-feature">
    <span class="feature-art" aria-hidden="true">✳</span>
    <h1>Build something remarkable.</h1>
    <p>A place to learn and create with CSS.</p>
  </section>
  <section class="split-content">
    <h2>Welcome back</h2>
    <form class="login-form">
      <label for="login-email">Email</label>
      <input id="login-email" type="email" autocomplete="username">
      <label for="login-password">Password</label>
      <input id="login-password" type="password" autocomplete="current-password">
      <button type="submit">Sign in</button>
    </form>
  </section>
</main>`,
    css: `.split-layout {
  display: flex;
  flex-wrap: wrap;
  min-block-size: 100dvh;
}
.split-feature,
.split-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  flex: 1 1 25rem;
  min-inline-size: 0;
  box-sizing: border-box;
  padding: clamp(1rem, 4vi, 4rem);
  overflow-wrap: anywhere;
}
.login-form { display: flex; flex-direction: column; gap: 0.75rem; }
.login-form > input { min-inline-size: 0; inline-size: 100%; box-sizing: border-box; }
LABratio`,
  },
  'empty': {
    title: 'Centered empty states',
    html: `<section class="empty-state">
  <span class="empty-state-icon" aria-hidden="true"></span>
  <h2>No projects yet</h2>
  <p>LABmessage</p>
  <a class="empty-state-action" href="/projects/new">Create project</a>
</section>`,
    css: `.empty-state {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  min-block-size: LABheight;
  padding: 2rem;
  box-sizing: border-box;
  text-align: center;
  overflow-wrap: anywhere;
}
.empty-state > h2,
.empty-state > p { margin: 0; }
.empty-state > p { max-inline-size: 35ch; }
.empty-state-icon {
  flex: 0 0 auto;
  inline-size: 4rem;
  max-inline-size: 100%;
  aspect-ratio: 8 / 5;
  border: 2px solid currentColor;
  border-radius: 0.25rem;
}`,
  },
};

export const recipes = {
  'center': {
    title: 'Center content',
    css: `.container {
  display: flex;
  justify-content: center;
  align-items: center;
}`,
  },
  'stack-row': {
    title: 'Horizontal stack',
    css: `.container { display: flex; align-items: center; gap: 1rem; }`,
  },
  'stack-column': {
    title: 'Vertical stack',
    css: `.container { display: flex; flex-direction: column; gap: 1rem; }`,
  },
  'between': {
    title: 'Space between items',
    css: `.container { display: flex; justify-content: space-between; gap: 1rem; }`,
  },
  'auto-margin': {
    title: 'Push the last item away',
    css: `.container { display: flex; gap: 1rem; }
.last-item { margin-inline-start: auto; }`,
  },
  'equal-width': {
    title: 'Equal-width items',
    css: `.container { display: flex; gap: 1rem; }
.item { flex: 1 1 0; min-inline-size: 0; }`,
  },
  'wrapping': {
    title: 'Responsive wrapping items',
    css: `.container { display: flex; flex-wrap: wrap; gap: 1rem; }
.item { flex: 1 1 15rem; min-inline-size: 0; }`,
  },
  'icon-content': {
    title: 'Fixed-size icon, flexible content',
    css: `.container { display: flex; gap: 0.75rem; }
.icon { flex: 0 0 auto; }
.content { flex: 1 1 auto; min-inline-size: 0; }`,
  },
  'footer': {
    title: 'Bottom-aligned footer',
    css: `.container { display: flex; flex-direction: column; }
.footer { margin-block-start: auto; }`,
  },
};
