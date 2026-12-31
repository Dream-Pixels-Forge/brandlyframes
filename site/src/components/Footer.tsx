const REPO = 'https://github.com/Dream-Pixels-Forge/brandlyframes';

export function Footer() {
  return (
    <footer className="border-t border-border-primary py-12 px-4 md:px-6 lg:px-8">
      <div className="mx-auto max-w-content-wide">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <a href="#top" className="flex items-center gap-2">
              <span className="w-5 h-5 rounded bg-accent grid place-items-center" aria-hidden="true">
                <span className="w-2 h-2 border-2 border-bg-primary rounded-[2px]" />
              </span>
              <span className="font-display text-lg text-accent tracking-wide">BRANDLYFRAMES</span>
            </a>
            <p className="mt-4 text-body text-text-muted max-w-xs">Programmatic video SDK for React. Frame → Pixels.</p>
          </div>
          <nav>
            <h4 className="font-medium text-text-primary mb-3">Documentation</h4>
            <ul className="space-y-2">
              <li><a href={`${REPO}/blob/main/docs/getting-started.md`} className="nav-link">Getting Started</a></li>
              <li><a href={`${REPO}/blob/main/docs/API.md`} className="nav-link">API Reference</a></li>
              <li><a href={`${REPO}/blob/main/docs/agent-native.md`} className="nav-link">Agent-Native</a></li>
              <li><a href={`${REPO}/blob/main/README.md`} className="nav-link">README</a></li>
            </ul>
          </nav>
          <nav>
            <h4 className="font-medium text-text-primary mb-3">Resources</h4>
            <ul className="space-y-2">
              <li><a href={`${REPO}/tree/main/packages`} className="nav-link">Packages</a></li>
              <li><a href={`${REPO}/tree/main/demo`} className="nav-link">Demo App</a></li>
              <li><a href={`${REPO}/issues`} className="nav-link">Issues</a></li>
            </ul>
          </nav>
          <nav>
            <h4 className="font-medium text-text-primary mb-3">Community</h4>
            <ul className="space-y-2">
              <li><a href={REPO} target="_blank" rel="noopener noreferrer" className="link">GitHub</a></li>
              <li><a href="https://npmjs.com/package/brandlyframes" target="_blank" rel="noopener noreferrer" className="link">npm</a></li>
            </ul>
          </nav>
        </div>
        <div className="pt-8 border-t border-border-primary flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-body-sm text-text-muted">MIT Licensed — Free for commercial use</p>
          <p className="text-body-sm text-text-muted">Built with ❤️ by the BrandlyFrames team</p>
        </div>
      </div>
    </footer>
  );
}
