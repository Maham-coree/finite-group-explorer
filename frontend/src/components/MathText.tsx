import katex from "katex";

export default function MathText({ children, display = false }: { children: string; display?: boolean }) {
  const html = katex.renderToString(children, {
    throwOnError: false,
    displayMode: display,
  });
  return (
    <span
      className={display ? "math-text display-math" : "math-text"}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
