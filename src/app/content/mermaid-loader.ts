import type { Mermaid } from 'mermaid';

/**
 * Lazy, one-shot mermaid loader.
 *
 * mermaid is ~500 KB. Most pages have no diagram, so it must never be part of the
 * initial bundle — the dynamic import below is what lets esbuild split it into
 * its own chunk, and the promise is memoised so a page with six diagrams fetches
 * it once.
 */
let pending: Promise<Mermaid> | undefined;

export function loadMermaid(): Promise<Mermaid> {
  pending ??= import('mermaid').then(({ default: mermaid }) => {
    mermaid.initialize({
      startOnLoad: false,
      // securityLevel 'strict' makes mermaid sanitise labels and refuse
      // click-handler directives. Diagram sources come from documentation the
      // repo controls, but the setting costs nothing and removes the question.
      securityLevel: 'strict',
      // 'base' is the only theme whose colours themeVariables may change; under
      // 'dark' every value below was silently ignored and the boxes were grey.
      theme: 'base',
      fontFamily: 'Manrope, Arial, Helvetica, sans-serif',
      // useMaxWidth false: a diagram keeps its natural size and its box scrolls
      // sideways. Squeezed to the column width, a wide one had unreadable text.
      flowchart: { curve: 'basis', padding: 14, nodeSpacing: 36, rankSpacing: 46, useMaxWidth: false },
      // Narrower actor boxes and gaps than mermaid's 150/50 defaults, so a
      // four-part conversation fits the text column; long messages wrap.
      sequence: { useMaxWidth: false, width: 116, actorMargin: 28, boxMargin: 8, messageMargin: 30, wrap: true },
      themeVariables: {
        darkMode: true,
        // The site palette: flag purple boxes, gold edges, lavender lines.
        background: '#17122a',
        primaryColor: '#2a1d4a',
        primaryTextColor: '#ffffff',
        primaryBorderColor: '#fcf434',
        lineColor: '#d0b4f5',
        secondaryColor: '#1f2a44',
        secondaryBorderColor: '#bde0fe',
        tertiaryColor: '#1d3a2a',
        tertiaryBorderColor: '#caffbf',
        clusterBkg: '#1c1533',
        clusterBorder: '#9c59d1',
        edgeLabelBackground: '#17122a',
        fontFamily: 'Manrope, Arial, Helvetica, sans-serif',
        fontSize: '15px',
        mainBkg: '#2a1d4a',
        nodeBorder: '#fcf434',
        nodeTextColor: '#ffffff',
        titleColor: '#fcf434',
        textColor: '#e8e4f7',
        // Sequence diagrams.
        actorBkg: '#2a1d4a',
        actorBorder: '#fcf434',
        actorTextColor: '#ffffff',
        actorLineColor: '#d0b4f5',
        signalColor: '#d0b4f5',
        signalTextColor: '#ffffff',
        labelBoxBkgColor: '#2a1d4a',
        labelBoxBorderColor: '#fcf434',
        labelTextColor: '#ffffff',
        noteBkgColor: '#3a2a10',
        noteBorderColor: '#fcf434',
        noteTextColor: '#ffffff',
        activationBkgColor: '#3a2a5c',
        sequenceNumberColor: '#0d0a14',
      },
    });
    return mermaid;
  });
  return pending;
}
