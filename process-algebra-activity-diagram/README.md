# Process Algebra Activity Diagram

A web-based UML Activity Diagram renderer using Process Algebra.
This project converts process algebra expressions into static
UML activity diagrams using JavaScript and SVG.

## Features

- Sequential, alternative, and parallel flows
- Initial and final nodes
- Action, decision, and merge nodes
- Fork and join nodes
- Swimlanes
- Guard conditions
- Basic object nodes and event actions
- Clean black-and-white SVG diagrams

## Project Structure

```text
process-algebra-activity-diagram/
├── js/
│   ├── tokenizer.js
│   ├── parser.js
│   ├── diagramBuilder.js
│   ├── layout.js
│   ├── renderer.js
│   └── main.js
├── tests/
│   ├── sequential.json
│   ├── alternative.json
│   ├── parallel.json
│   ├── swimlanes.json
│   └── advanced.json
├── index.html
├── style.css
└── README.md
```

## How to Run

1. Open the project folder in VS Code.
2. Install the Live Server extension.
3. Right-click `index.html`.
4. Select **Open with Live Server**.
5. Enter a process algebra expression or select a test case.

## Example

```text
i1 . i2 . i3 . ◉
```

This expression represents a sequence of three actions.

## Technologies

- HTML
- CSS
- JavaScript
- SVG
- JSON

## Current Limitations

The diagrams are static and use basic layout algorithms.
Advanced test cases use JSON data, while the process algebra
parser currently supports basic sequential expressions.

## Project Goal

To provide a clean, professional, and accurate visual
representation of UML activity diagrams based on process algebra.
