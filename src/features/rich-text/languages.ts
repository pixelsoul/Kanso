/** Of the highlighter's many languages, the ones to choose from. Others still work in Markdown. */
export const LANGUAGES = [
  { id: "bash", name: "Bash" },
  { id: "c", name: "C" },
  { id: "cpp", name: "C++" },
  { id: "csharp", name: "C#" },
  { id: "css", name: "CSS" },
  { id: "diff", name: "Diff" },
  { id: "go", name: "Go" },
  { id: "xml", name: "HTML, XML" },
  { id: "java", name: "Java" },
  { id: "javascript", name: "JavaScript" },
  { id: "json", name: "JSON" },
  { id: "kotlin", name: "Kotlin" },
  { id: "markdown", name: "Markdown" },
  { id: "php", name: "PHP" },
  { id: "python", name: "Python" },
  { id: "ruby", name: "Ruby" },
  { id: "rust", name: "Rust" },
  { id: "sql", name: "SQL" },
  { id: "swift", name: "Swift" },
  { id: "typescript", name: "TypeScript" },
  { id: "yaml", name: "YAML" },
]

export const languageName = (id: string) =>
  LANGUAGES.find((language) => language.id === id)?.name ?? id
