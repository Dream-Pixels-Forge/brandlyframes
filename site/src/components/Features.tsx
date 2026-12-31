export function Features() {
  const features = [
    {
      title: 'Deterministic by Design',
      description: 'Same frame number always yields identical pixels. No flicker, no drift, no surprises.',
      icon: <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>,
    },
    {
      title: 'Frame-Accurate Video',
      description: 'First-class frame-exact video with rational timebase, VFR normalization, alpha support, and per-pixel access.',
      icon: <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}><path d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/><path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>,
    },
    {
      title: 'Parallel Rendering',
      description: 'Chunked frame ranges across workers. Resumable, cancellable, with automatic retry.',
      icon: <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}><path d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/></svg>,
    },
    {
      title: 'Cinema Black Design',
      description: 'Premium dark-first UI with orange accent. Accessible, beautiful, production-ready.',
      icon: <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}><path d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"/></svg>,
    },
    {
      title: 'Clean-room Implementation',
      description: 'Zero Remotion code. MIT licensed. No render fees. No vendor lock-in. Deploy anywhere.',
      icon: <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>,
    },
    {
      title: 'Agent-Native',
      description: 'MCP server for AI agents: list compositions, edit props, render stills/videos, inspect timeline.',
      icon: <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}><path d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 002 2v10a2 2 0 002 2z"/></svg>,
    },
  ];

  return (
    <section id="features" className="section bg-surface/50" aria-labelledby="features-heading">
      <div className="container">
        <header className="text-center mb-16">
          <p className="eyebrow justify-center">Determinism first</p>
          <h2 id="features-heading" className="text-heading-xl mb-4">Why BrandlyFrames?</h2>
          <p className="text-body-lg text-text-muted max-w-2xl mx-auto">
            Built from the ground up for determinism, performance, and developer experience.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <article 
              key={feature.title} 
              className="card-hover p-6 animate-on-scroll"
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              <div className="w-12 h-12 rounded-xl bg-accent-dim flex items-center justify-center mb-4">
                {feature.icon}
              </div>
              <h3 className="text-heading-md mb-2">{feature.title}</h3>
              <p className="text-body text-text-muted">{feature.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
