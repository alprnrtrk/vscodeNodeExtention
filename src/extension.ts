import * as vscode from 'vscode';
import { getNonce } from './nonce';

export function activate(context: vscode.ExtensionContext) {
  const disposable = vscode.commands.registerCommand(
    'blueprintBubbles.openCanvas',
    () => {
      const panel = vscode.window.createWebviewPanel(
        'blueprintCanvas',
        'Blueprint Bubble Canvas',
        vscode.ViewColumn.Active,
        {
          enableScripts: true,
          retainContextWhenHidden: true,
          localResourceRoots: [
            vscode.Uri.joinPath(context.extensionUri, 'media')
          ]
        }
      );

      const nonce = getNonce();
      const scriptUri = panel.webview.asWebviewUri(
        vscode.Uri.joinPath(context.extensionUri, 'media', 'main.js')
      );
      const styleUri = panel.webview.asWebviewUri(
        vscode.Uri.joinPath(context.extensionUri, 'media', 'styles.css')
      );

      panel.webview.html = getWebviewContent(scriptUri, styleUri, nonce);
    }
  );

  context.subscriptions.push(disposable);
}

export function deactivate() {
  // Nothing to cleanup
}

function getWebviewContent(scriptUri: vscode.Uri, styleUri: vscode.Uri, nonce: string) {
  return /* html */ `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src vscode-resource: https: data:; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}';">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <link nonce="${nonce}" rel="stylesheet" href="${styleUri}">
      <title>Blueprint Bubble Canvas</title>
    </head>
    <body>
      <div id="app">
        <header class="toolbar">
          <div class="title">Blueprint Bubble Canvas</div>
          <div class="actions">
            <button id="add-function" type="button">Add Function Bubble</button>
            <button id="duplicate-selection" type="button">Duplicate Selection</button>
            <button id="clear-canvas" type="button">Clear</button>
          </div>
        </header>
        <main id="canvas-wrapper">
          <svg id="connection-layer"></svg>
          <div id="canvas"></div>
        </main>
        <aside id="inspector" aria-label="Inspector" tabindex="0">
          <h2>Inspector</h2>
          <div id="inspector-content">Select a bubble to edit its title and ports.</div>
        </aside>
      </div>
      <script nonce="${nonce}" src="${scriptUri}"></script>
    </body>
    </html>`;
}
