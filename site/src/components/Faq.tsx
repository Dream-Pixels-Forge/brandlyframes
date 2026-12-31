const FAQS = [
  {
    q: 'What does "frame to pixels, not rendered" mean?',
    a: 'A composition is a pure function of the frame number. There is no hidden timeline state — given the same frame and the same props you get identical pixels on every machine, every run. That determinism is what makes parallel rendering, resumption and verification possible.',
  },
  {
    q: 'Does it replace Remotion?',
    a: 'BrandlyFrames is built on the same idea — programmatic video as React — and stays deliberately small. Use it where you want a lean, agent-friendly core; reach for Remotion when you need its full ecosystem. They coexist without pain.',
  },
  {
    q: 'Which formats and resolutions can I export?',
    a: 'MP4 (H.264), WebM, GIF and PNG sequences up to 4K in the stable release. 8K and HDR pipelines ship with the Cloud renderer — same code, bigger canvas.',
  },
  {
    q: 'How does deterministic rendering actually stay deterministic?',
    a: 'FrameStore normalizes timebases to a rational clock, animations are spring-based and pure, and every render reports drift against its reference frames. If drift is not zero, the run fails — you never ship a frame you cannot prove.',
  },
  {
    q: 'Can an AI agent drive the SDK?',
    a: 'Yes. @brandlyframes/agent-mcp exposes list, edit, render and inspect as typed MCP tools. Agents plan shots, scrub the preview, and render receipts instead of hand-writing shell commands.',
  },
  {
    q: 'What will this cost me?',
    a: 'The SDK is MIT and free forever, including for commercial projects. Cloud rendering is usage-based and currently in beta; PRO team plans are coming.',
  },
];

export function Faq() {
  return (
    <section id="faq" className="bf-dark" style={{ padding: 'var(--section-pad) 5vw' }} aria-labelledby="faq-heading">
      <div style={{ maxWidth: 880, margin: '0 auto' }}>
        <div className="gf-head gf-dark">
          <p className="eyebrow">Before you commit</p>
          <h2 id="faq-heading" className="gf-h2 mt-4">
            Straight answers<span> about the engine.</span>
          </h2>
        </div>

        <div className="bf-faq mt-12" style={{ maxWidth: 880, margin: '0 auto' }}>
          {FAQS.map((f) => (
            <details key={f.q}>
              <summary>
                {f.q}
                <span className="pm" aria-hidden="true">
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                </span>
              </summary>
              <p className="ans">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Faq;
