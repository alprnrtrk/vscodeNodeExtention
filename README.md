# Blueprint Bubble Canvas

VS Code extension that opens a webview canvas for creating Blueprint-inspired function bubbles. Nodes are draggable, editable, and can be connected with curved lines. A simple inspector lets you rename a bubble and adjust its inputs/outputs.

## Features
- Command **Blueprint Bubbles: Open Canvas** opens the interactive canvas.
- Add function bubbles, drag to rearrange, and duplicate the current selection.
- Click an output port then an input port to create a connection.
- Edit bubble titles and ports from the inspector sidebar.
- Clear the canvas to start fresh.

## Development
```
npm install
npm run compile
```

Launch the extension using the `Run Extension` target in VS Code.
