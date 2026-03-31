const fs = require('fs');
const path = require('path');
const vscode = require('vscode');

const STYLE_MARKER_START = '/* secondary-sidebar-aside:start */';
const STYLE_MARKER_END = '/* secondary-sidebar-aside:end */';
const EMBEDDED_CSS = `.part.auxiliarybar.basepanel.right.pane-composite-part {
   display: flex;
   flex-direction: row-reverse;
}

.part.auxiliarybar.basepanel.right.pane-composite-part>.composite.has-composite-bar.title {
   height: unset;
   display: flex;
   flex-direction: column;
}

.part.auxiliarybar.basepanel.right.pane-composite-part>.composite.has-composite-bar {
   margin-top: 35px;
}

.part.auxiliarybar.basepanel.right.pane-composite-part>.content {
   margin-top: 35px;
}

.part.auxiliarybar.basepanel.right.pane-composite-part>.composite.title.has-composite-bar>.composite-bar-container>.composite-bar>.monaco-action-bar>ul.actions-container {
   flex-direction: column;
}

.part.auxiliarybar.basepanel.right.pane-composite-part>.composite.title.has-composite-bar>.composite-bar-container>.composite-bar>.monaco-action-bar>ul.actions-container>.action-item.icon {
   height: unset;
}

.part.auxiliarybar.basepanel.right.pane-composite-part>.composite.title.has-composite-bar>.composite-bar-container>.composite-bar>.monaco-action-bar>ul.actions-container>.action-item.icon>a {
   mask-size: 24px;
   height: 48px;
   width: 48px;
   justify-content: center;
   align-items: center;
}

.part.auxiliarybar.basepanel.right.pane-composite-part>.composite.title.has-composite-bar>.composite-bar-container>.composite-bar>.monaco-action-bar>ul.actions-container>.action-item.icon>a::before {
   left: unset;
   position: unset;
   font-size: 24px;
}

.part.auxiliarybar.basepanel.right.pane-composite-part>.composite.title.has-composite-bar>.global-actions>.monaco-toolbar>.monaco-action-bar>.actions-container>.action-item.menu-entry>.action-label.codicon.codicon-panel-close {
   display: none;
}

.part.auxiliarybar.basepanel.right.pane-composite-part>.composite.title.has-composite-bar>.title-label {
   display: block;
   position: absolute;
   top: 0;
   left: 0;
}

.part.auxiliarybar.basepanel.right.pane-composite-part>.composite.title.has-composite-bar>.title-actions {
   position: absolute;
   top: 0;
   right: 50px;
}

.part.auxiliarybar.basepanel.right.pane-composite-part>.composite.title.has-composite-bar>.title-actions>.monaco-toolbar>.monaco-action-bar>.actions-container>.action-item>.action-label {
   display: flex;
}

.part.auxiliarybar.basepanel.right.pane-composite-part>.composite.title.has-composite-bar>.global-actions {
   position: absolute;
   top: 6px;
   right: 0;
}`;

function activate(context) {
   const applyStylesCommand = vscode.commands.registerCommand('secondarySidebarAside.applyStyles', async () => {
      await applyStyles();
   });

   const removeStylesCommand = vscode.commands.registerCommand('secondarySidebarAside.removeStyles', async () => {
      await removeStyles();
   });

   context.subscriptions.push(applyStylesCommand);
   context.subscriptions.push(removeStylesCommand);

   applyStyles().catch((error) => {
      vscode.window.showErrorMessage(`Secondary Sidebar Aside: ${error.message}`);
   });
}

function deactivate() { }

async function applyStyles() {
   const workbenchHtmlPath = getWorkbenchHtmlPath();
   const html = readWorkbenchHtml(workbenchHtmlPath);
   const styleBlock = `\n${STYLE_MARKER_START}\n<style id="secondary-sidebar-aside-style">\n${EMBEDDED_CSS}\n</style>\n${STYLE_MARKER_END}\n`;

   let nextHtml;

   if (html.includes(STYLE_MARKER_START) && html.includes(STYLE_MARKER_END)) {
      const pattern = new RegExp(`${escapeRegExp(STYLE_MARKER_START)}[\\s\\S]*?${escapeRegExp(STYLE_MARKER_END)}`, 'm');
      nextHtml = html.replace(pattern, styleBlock.trim());
   } else if (html.includes('</html>')) {
      nextHtml = html.replace('</html>', `${styleBlock}</html>`);
   } else {
      throw new Error('Unable to inject CSS because </html> was not found in the VS Code workbench file.');
   }

   if (nextHtml !== html) {
      fs.writeFileSync(workbenchHtmlPath, nextHtml, 'utf8');
   }

   vscode.window.showInformationMessage('Secondary Sidebar Aside: custom CSS applied. Restart VS Code or reload the window if needed.');
}

async function removeStyles() {
   const workbenchHtmlPath = getWorkbenchHtmlPath();
   const html = readWorkbenchHtml(workbenchHtmlPath);

   if (!html.includes(STYLE_MARKER_START) || !html.includes(STYLE_MARKER_END)) {
      vscode.window.showInformationMessage('Secondary Sidebar Aside: custom CSS is not currently applied.');
      return;
   }

   const pattern = new RegExp(`\\n?${escapeRegExp(STYLE_MARKER_START)}[\\s\\S]*?${escapeRegExp(STYLE_MARKER_END)}\\n?`, 'm');
   const nextHtml = html.replace(pattern, '\n');

   if (nextHtml !== html) {
      fs.writeFileSync(workbenchHtmlPath, nextHtml, 'utf8');
   }

   vscode.window.showInformationMessage('Secondary Sidebar Aside: custom CSS removed. Restart VS Code or reload the window if needed.');
}

function readWorkbenchHtml(workbenchHtmlPath) {
   if (!fs.existsSync(workbenchHtmlPath)) {
      throw new Error(`VS Code workbench file not found: ${workbenchHtmlPath}`);
   }

   return fs.readFileSync(workbenchHtmlPath, 'utf8');
}

function getWorkbenchHtmlPath() {
   const appRoot = vscode.env.appRoot;

   if (!appRoot) {
      throw new Error('Cannot detect VS Code appRoot.');
   }

   const candidates = [
      path.join(appRoot, 'out', 'vs', 'code', 'electron-browser', 'workbench', 'workbench.html'),
      path.join(appRoot, 'vs', 'code', 'electron-browser', 'workbench', 'workbench.html'),
      path.join(appRoot, 'out', 'vs', 'code', 'electron-sandbox', 'workbench', 'workbench.html'),
      path.join(appRoot, 'vs', 'code', 'electron-sandbox', 'workbench', 'workbench.html'),
      path.join(appRoot, 'out', 'vs', 'code', 'electron-browser', 'workbench', 'workbench.esm.html'),
      path.join(appRoot, 'vs', 'code', 'electron-browser', 'workbench', 'workbench.esm.html'),
      path.join(appRoot, 'out', 'vs', 'code', 'electron-sandbox', 'workbench', 'workbench.esm.html'),
      path.join(appRoot, 'vs', 'code', 'electron-sandbox', 'workbench', 'workbench.esm.html')
   ];

   for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
         return candidate;
      }
   }

   throw new Error(`VS Code workbench file not found. Checked: ${candidates.join(' | ')}`);
}

function escapeRegExp(value) {
   return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = {
   activate,
   deactivate,
};
