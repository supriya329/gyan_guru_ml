import { LessonContent } from "./gemini";

export function generateIpynb(lesson: LessonContent, images: Record<string, string> = {}): string {
  const cells = [
    {
      cell_type: "markdown",
      metadata: {},
      source: [`# ${lesson.title}\n`, `**Level:** ${lesson.introduction.split('\n')[0].includes('Level') ? '' : 'Generated for your level'}\n`]
    },
    {
      cell_type: "markdown",
      metadata: {},
      source: [
        "## Introduction\n", 
        lesson.introduction, 
        images.introduction ? `\n\n<img src="${images.introduction}" width="100%" />` : ""
      ]
    },
    {
      cell_type: "markdown",
      metadata: {},
      source: [
        "## Core Concepts\n", 
        ...lesson.core_concepts.map(c => `- ${c}\n`),
        images.concept0 ? `\n\n<img src="${images.concept0}" width="100%" />` : "",
        images.concept1 ? `\n\n<img src="${images.concept1}" width="100%" />` : ""
      ]
    },
    {
      cell_type: "markdown",
      metadata: {},
      source: [
        "## Mathematical Explanation\n", 
        lesson.mathematical_explanation,
        images.math ? `\n\n<img src="${images.math}" width="100%" />` : ""
      ]
    },
    {
      cell_type: "markdown",
      metadata: {},
      source: ["## Python Implementation\n", lesson.python_example.explanation]
    },
    {
      cell_type: "code",
      execution_count: null,
      metadata: {},
      outputs: [],
      source: [lesson.python_example.code]
    },
    {
      cell_type: "markdown",
      metadata: {},
      source: ["## Flashcards\n", ...lesson.flashcards.map(f => `**Q:** ${f.question}\n**A:** ${f.answer}\n\n`)]
    },
    {
      cell_type: "markdown",
      metadata: {},
      source: ["## Quiz\n", "### Multiple Choice\n", ...lesson.quiz.mcqs.map((q, i) => `${i+1}. ${q.question}\n${q.options.map((o, j) => `   - ${o}\n`).join('')}\n`)]
    }
  ];

  const notebook = {
    cells,
    metadata: {
      kernelspec: {
        display_name: "Python 3",
        language: "python",
        name: "python3"
      },
      language_info: {
        codemirror_mode: {
          name: "ipython",
          version: 3
        },
        file_extension: ".py",
        mimetype: "text/x-python",
        name: "python",
        nbconvert_exporter: "python",
        pygments_lexer: "ipython3",
        version: "3.8.10"
      }
    },
    nbformat: 4,
    nbformat_minor: 4
  };

  return JSON.stringify(notebook, null, 2);
}

export function downloadFile(content: string, filename: string, contentType: string) {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
