export function CTA() {
  return (
    <section id="install" className="section bg-gradient-to-b from-surface/50 to-transparent" aria-labelledby="cta-heading">
      <div className="container-narrow text-center">
        <p className="eyebrow justify-center">Under five minutes</p>
        <h2 id="cta-heading" className="text-heading-xl mb-4">Ready to start creating?</h2>
        <p className="text-body-lg text-text-muted mb-8 max-w-xl mx-auto">
          Install BrandlyFrames and render your first video in under 5 minutes.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <div className="font-mono text-body bg-surface-elevated px-4 py-3 rounded-lg border border-border-primary inline-flex items-center gap-2">
            <kbd className="px-2 py-1 bg-bg-primary rounded text-text-primary">pnpm</kbd>
            <span>add brandlyframes @brandlyframes/player @brandlyframes/renderer</span>
          </div>
          <a
            href="https://github.com/Dream-Pixels-Forge/brandlyframes/blob/main/docs/getting-started.md"
            className="btn-primary px-8 py-3"
          >
            Read the Guide
          </a>
        </div>
      </div>
    </section>
  );
}
